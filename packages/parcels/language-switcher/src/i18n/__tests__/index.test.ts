import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  document.documentElement.lang = '';
});

it('starts the dev server in English for a regional English browser', async () => {
  document.documentElement.lang = 'fr';
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US']);
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');

  // Import after setting the browser languages, which i18next reads when it starts.
  const { default: i18n } = await import('..');

  expect(i18n.language).toBe('en');
  await vi.waitFor(() => expect(document.documentElement.lang).toBe('en'));
});
