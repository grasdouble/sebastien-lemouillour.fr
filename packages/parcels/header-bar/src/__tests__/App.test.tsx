import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import App from '../App';

vi.mock('../i18n', () => ({}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'fr', changeLanguage: vi.fn() },
  }),
}));
vi.mock('@grasdouble/lufa_design-system', () => ({
  Button: ({ children, 'aria-label': label }: React.PropsWithChildren<{ 'aria-label': string }>) => (
    <button aria-label={label}>{children}</button>
  ),
  Cluster: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
}));

describe('App', () => {
  afterEach(cleanup);

  it('offers language and version preferences together', () => {
    render(<App />);

    const preferences = within(screen.getByRole('group', { name: 'preferences.label' }));
    expect(preferences.getByRole('button', { name: 'FR — Français' })).toBeTruthy();
    expect(preferences.getByRole('button', { name: 'EN — English' })).toBeTruthy();
    expect(preferences.getByLabelText('style.label — style.studio')).toBeTruthy();
  });
});
