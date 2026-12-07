import type { RegisterApplicationConfig } from 'single-spa';
import { addErrorHandler, registerApplication, start } from 'single-spa';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { showStartupError } from '../bootstrap';

vi.mock('single-spa', () => ({ registerApplication: vi.fn(), start: vi.fn(), addErrorHandler: vi.fn() }));
vi.mock('@grasdouble/slm_shared', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  initializeGoogleAnalytics: vi.fn(),
}));
vi.mock('../bootstrap', () => ({ showStartupError: vi.fn() }));
vi.mock('../i18n', () => ({}));
vi.mock('import-map-overrides', () => ({}));

describe('container registration', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });
  afterEach(() => {
    delete document.documentElement.dataset.portfolioStyle;
    window.history.replaceState(null, '', '/');
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('registers every route and handles parcel failures', async () => {
    await import('../main');
    expect(start).toHaveBeenCalledOnce();
    const registrations = vi
      .mocked(registerApplication)
      .mock.calls.map(([config]) => config as RegisterApplicationConfig);
    expect(registrations).toHaveLength(7);
    const location = (pathname: string) => ({ pathname }) as Location;
    for (const registration of registrations) {
      const active = registration.activeWhen as (location: Location) => boolean;
      expect(typeof active(location('/'))).toBe('boolean');
      active(location('/not-found'));
    }
    for (const pathname of [
      '/learn',
      '/learn/catalog/guide',
      '/ai/chat',
      '/studio/experience',
      '/studio/contact',
      '/editorial',
      '/graphic',
      '/signal',
      '/signal/unknown',
    ]) {
      const active = registrations.filter((registration) =>
        (registration.activeWhen as (location: Location) => boolean)(location(pathname))
      );
      expect(active.map(({ name }) => name)).toEqual(['@grasdouble/slm_parcel_language-switcher']);
    }
    for (const [pathname, owner] of [
      ['/', 'home'],
      ['/contact', 'contact'],
      ['/contact/', 'contact'],
      ['/experience', 'experience'],
      ['/experience/', 'experience'],
      ['/projects', 'projects'],
      ['/projects/', 'projects'],
      ['/skills', 'skills'],
      ['/skills/', 'skills'],
    ]) {
      const active = registrations.filter((registration) =>
        (registration.activeWhen as (location: Location) => boolean)(location(pathname))
      );
      expect(active.map(({ name }) => name)).toEqual([
        '@grasdouble/slm_parcel_language-switcher',
        `@grasdouble/slm_parcel_${owner}`,
      ]);
    }
    const preview = registrations[0];
    expect((preview.activeWhen as (location: Location) => boolean)(location('/loader'))).toBe(true);
    expect(await (preview.app as () => Promise<unknown>)()).toBeTruthy();
    const parcel = registrations.find(({ name }) => name === '@grasdouble/slm_parcel_home');
    expect(parcel).toBeTruthy();
    // The module specifier is deliberately unresolved by the Node test environment.
    await (parcel!.app as () => Promise<unknown>)().catch(() => undefined);
    const handler = vi.mocked(addErrorHandler).mock.calls[0][0];
    handler(Object.assign(new Error('CDN unavailable'), { appOrParcelName: 'home' }));
    expect(showStartupError).toHaveBeenCalledOnce();
  });

  it('leaves non-portfolio URLs and their appearance unchanged in production', async () => {
    vi.stubEnv('DEV', false);
    window.history.replaceState(null, '', '/learn?source=nav#catalog');
    // Load the entry point after setting the production URL and environment.
    await import('../main');

    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/learn?source=nav#catalog');
    expect(document.documentElement.dataset.portfolioStyle).toBeUndefined();
  });
});
