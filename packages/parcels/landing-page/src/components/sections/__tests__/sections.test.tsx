import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ContactSection } from '../ContactSection/ContactSection';
import { FeaturedWorkSection } from '../FeaturedWorkSection/FeaturedWorkSection';
import { ResponsibilitiesSection } from '../ResponsibilitiesSection/ResponsibilitiesSection';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'fr' } }),
  Trans: ({ i18nKey }: { i18nKey: string }) => <span>{i18nKey}</span>,
}));

vi.mock('@grasdouble/lufa_design-system', () => ({
  Box: ({ children, ...props }: React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>) => (
    <div {...props}>{children}</div>
  ),
  Button: ({
    children,
    href,
    'aria-label': ariaLabel,
  }: React.PropsWithChildren<{ href?: string; 'aria-label'?: string }>) => (
    <a href={href} aria-label={ariaLabel}>
      {children}
    </a>
  ),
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
  Divider: () => <hr />,
}));

describe('ResponsibilitiesSection', () => {
  afterEach(cleanup);
  it('leads with the AI point of contact and retains the other areas of responsibility', () => {
    render(<ResponsibilitiesSection />);

    expect(screen.getByRole('region', { name: 'responsibilities.title' })).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'responsibilities.ai.title',
      'responsibilities.architecture.title',
      'responsibilities.quality.title',
      'responsibilities.teams.title',
    ]);
  });
});

describe('ContactSection', () => {
  afterEach(cleanup);
  it('associates the contact region with the shared page heading and renders contact links', () => {
    render(
      <>
        <h1 id="contact-title">contact.title</h1>
        <ContactSection headingId="contact-title" />
      </>
    );

    const contact = screen.getByRole('region', { name: 'contact.title' });
    expect(within(contact).getByText('contact.linkedin')).toBeTruthy();
    expect(within(contact).getByText('contact.githubPersonal')).toBeTruthy();
    expect(within(contact).getByText('contact.githubPro')).toBeTruthy();
  });
});

describe('FeaturedWorkSection', () => {
  afterEach(cleanup);

  it.each([
    ['Wait What?', 'wait-what', 'https://waitwhat.grasdouble.fr/'],
    ['Ma Position GPS', 'ma-position-gps', 'https://www.mapositiongps.fr/'],
    ['LexiGrid', 'lexigrid', 'https://lexigrid.grasdouble.fr/'],
    ['Kitia', 'kitia', 'https://kitia.grasdouble.fr/'],
  ])('links the %s card to its own details', (name, id, url) => {
    render(<FeaturedWorkSection />);

    const projects = within(screen.getByRole('region', { name: 'studioProjects.featuredTitle' }));
    const card = projects.getByRole('link', { name });
    expect(card.getAttribute('href')).toBe(`#${id}`);
    expect(within(card).getByRole('heading', { name })).toBeTruthy();

    const detail = screen.getByRole('region', { name });
    expect(detail.id).toBe(id);
    expect(within(detail).getByRole('img', { name: `studioProjects.cases.${id}.imageAlt` })).toBeTruthy();
    expect(within(detail).getByRole('link').getAttribute('href')).toBe(url);
  });

  it('lists Kitia first and the Grasdouble catalog last in the project grid', () => {
    render(<FeaturedWorkSection />);

    const projects = within(screen.getByRole('region', { name: 'studioProjects.featuredTitle' }));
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
