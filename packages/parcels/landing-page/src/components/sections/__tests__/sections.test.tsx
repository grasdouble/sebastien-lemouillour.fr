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
  it('presents the three areas of responsibility', () => {
    render(<ResponsibilitiesSection />);

    expect(screen.getByRole('region', { name: 'responsibilities.title' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'responsibilities.architecture.title' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'responsibilities.quality.title' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'responsibilities.teams.title' })).toBeTruthy();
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
  it('links the case study and the catalog to different destinations', () => {
    render(<FeaturedWorkSection />);

    const kitia = within(screen.getByRole('region', { name: 'Kitia' }));
    expect(kitia.getByRole('img', { name: 'kitia.imageAlt' })).toBeTruthy();
    expect(kitia.getByRole('link', { name: 'kitia.link' }).getAttribute('href')).toBe('https://kitia.grasdouble.fr/');

    const catalog = within(screen.getByRole('region', { name: 'Grasdouble' }));
    const link = catalog.getByRole('link', { name: 'grasdouble.link' });
    expect(link.getAttribute('href')).toBe('https://grasdouble.fr/#projets');
    expect(within(link).getByRole('heading', { name: 'Grasdouble' })).toBeTruthy();
  });
});
