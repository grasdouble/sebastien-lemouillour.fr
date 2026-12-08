import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { PortfolioNavigation } from '../PortfolioNavigation';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

afterEach(cleanup);

it('renders section links without a current-page marker on the home page', () => {
  render(<PortfolioNavigation />);

  const navigation = screen.getByRole('navigation', { name: 'hero.sectionIndex' });
  const links = [...navigation.querySelectorAll('a')];

  expect(links.map((link) => link.getAttribute('href'))).toEqual(['/experience', '/skills', '/projects', '/contact']);
  expect(navigation.querySelector('a[href="/"]')).toBeNull();
  expect(navigation.querySelectorAll('a[aria-current="page"]')).toHaveLength(0);
});

it('renders a home link and marks the active section on a section page', () => {
  render(<PortfolioNavigation current="skills" />);

  const navigation = screen.getByRole('navigation', { name: 'hero.sectionIndex' });

  expect(navigation.querySelector('a[href="/"]')).not.toBeNull();
  expect(navigation.querySelector('a[href="/skills"]')?.getAttribute('aria-current')).toBe('page');
  expect(navigation.querySelectorAll('a[aria-current="page"]')).toHaveLength(1);
});
