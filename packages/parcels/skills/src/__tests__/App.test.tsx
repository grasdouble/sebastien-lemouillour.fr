import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import i18n from '@grasdouble/slm_shared/portfolio-i18n';

import App from '../App';

afterEach(cleanup);

it('publishes the localized Skills heading and accessible region', async () => {
  await i18n.changeLanguage('fr');
  render(<App />);

  expect(screen.getByRole('heading', { level: 1, name: 'Compétences techniques' })).toBeTruthy();
  expect(screen.getByRole('region', { name: 'Compétences techniques' })).toBeTruthy();

  await act(async () => {
    await i18n.changeLanguage('en');
  });

  expect(screen.getByRole('heading', { level: 1, name: 'Technical skills' })).toBeTruthy();
  expect(screen.getByRole('region', { name: 'Technical skills' })).toBeTruthy();
});
