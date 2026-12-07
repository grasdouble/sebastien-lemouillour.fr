import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FeaturedWorkSection } from '../FeaturedWorkSection';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'fr' } }),
}));

vi.mock('@grasdouble/lufa_design-system', () => ({
  Button: ({ children, href }: React.PropsWithChildren<{ href?: string }>) => <a href={href}>{children}</a>,
  Card: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Container: ({
    children,
    as: As = 'div',
    ...props
  }: React.PropsWithChildren<{ as?: React.ElementType } & React.HTMLAttributes<HTMLElement>>) => (
    <As {...props}>{children}</As>
  ),
  Stack: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Text: ({ children, as: As = 'span', id }: React.PropsWithChildren<{ as?: React.ElementType; id?: string }>) => (
    <As id={id}>{children}</As>
  ),
}));

describe('FeaturedWorkSection', () => {
  afterEach(cleanup);

  it.each([
    ['Wait What?', 'wait-what', 'https://waitwhat.grasdouble.fr/'],
    ['Ma Position GPS', 'ma-position-gps', 'https://www.mapositiongps.fr/'],
    ['LexiGrid', 'lexigrid', 'https://lexigrid.grasdouble.fr/'],
    ['Kitia', 'kitia', 'https://kitia.grasdouble.fr/'],
  ])('links the %s card to its own details', (name, id, url) => {
    render(<FeaturedWorkSection />);

    const projects = within(screen.getByRole('region', { name: 'projectShowcase.featuredTitle' }));
    const card = projects.getByRole('link', { name });
    expect(card.getAttribute('href')).toBe(`#${id}`);
    expect(within(card).getByRole('heading', { name })).toBeTruthy();

    const detail = screen.getByRole('region', { name });
    expect(detail.id).toBe(id);
    expect(within(detail).getByRole('img', { name: `projectShowcase.cases.${id}.imageAlt` })).toBeTruthy();
    expect(within(detail).getByRole('link').getAttribute('href')).toBe(url);
  });

  it('lists Kitia first and the Grasdouble catalog last in the project grid', () => {
    render(<FeaturedWorkSection />);

    const projects = within(screen.getByRole('region', { name: 'projectShowcase.featuredTitle' }));
    expect(projects.getAllByRole('link').map((link) => within(link).getByRole('heading').textContent)).toEqual([
      'Kitia',
      'Wait What?',
      'Ma Position GPS',
      'LexiGrid',
      'Grasdouble',
    ]);
    expect(projects.getByRole('link', { name: 'Grasdouble' }).getAttribute('href')).toBe(
      'https://grasdouble.fr/#projets'
    );
  });
});
