import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import i18n from '@grasdouble/slm_shared/portfolio-i18n';

import App from '../App';

afterEach(cleanup);

it('publishes the localized Experience heading and page metadata', async () => {
  await i18n.changeLanguage('fr');
  render(<App />);

  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 1, name: 'Expérience' })).toBeTruthy();
  expect(document.title).toBe('Expérience — Sébastien Le Mouillour');
  expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
    'Le parcours professionnel de Sébastien Le Mouillour et ses domaines d’intervention en ingénierie frontend.'
  );
  expect(document.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(
    'https://sebastien-lemouillour.fr/experience'
  );

  await act(async () => {
    await i18n.changeLanguage('en');
  });

  expect(screen.getByRole('heading', { level: 1, name: 'Experience' })).toBeTruthy();
  expect(document.title).toBe('Experience — Sébastien Le Mouillour');
  expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
    'Career timeline and frontend engineering focus of Sébastien Le Mouillour.'
  );
});
