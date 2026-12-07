import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import i18n from '@grasdouble/slm_shared/portfolio-i18n';

import App from '../App';

afterEach(cleanup);

it('publishes the Projects heading and metadata in the current language', async () => {
  await i18n.changeLanguage('fr');
  render(<App />);

  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  const socialUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
  expect(screen.getByRole('heading', { level: 1, name: 'Projets' })).toBeTruthy();
  expect(document.title).toBe('Projets — Sébastien Le Mouillour');
  expect(description?.content).toContain('Découvrez Kitia');

  await act(async () => {
    await i18n.changeLanguage('en');
  });

  expect(screen.getByRole('heading', { level: 1, name: 'Projects' })).toBeTruthy();
  expect(document.title).toBe('Projects — Sébastien Le Mouillour');
  expect(description?.content).toContain('Explore Kitia');
  expect(socialUrl?.content).toBe('https://sebastien-lemouillour.fr/projects');
});
