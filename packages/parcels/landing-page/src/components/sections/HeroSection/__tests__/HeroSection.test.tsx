import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { HeroSection } from '../HeroSection';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('@grasdouble/lufa_design-system', () => ({
  Box: ({
    children,
    as: As = 'div',
    ...props
  }: React.PropsWithChildren<{ as?: React.ElementType } & React.HTMLAttributes<HTMLElement>>) => (
    <As {...props}>{children}</As>
  ),
  Button: ({ children, href }: React.PropsWithChildren<{ href: string }>) => <a href={href}>{children}</a>,
  Cluster: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Container: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Stack: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Text: ({ children, as: As = 'span' }: React.PropsWithChildren<{ as?: React.ElementType }>) => <As>{children}</As>,
}));

describe('HeroSection', () => {
  afterEach(cleanup);

  it('renders hero title and translated content', () => {
    render(<HeroSection />);

    expect(screen.getByText('Sébastien Le Mouillour')).toBeTruthy();
    expect(screen.getByText('hero.subtitle')).toBeTruthy();
    expect(screen.getByText('hero.intro')).toBeTruthy();
    expect(screen.getByText('hero.personal')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'hero.experience' }).getAttribute('href')).toBe('#experience');
    expect(screen.getByRole('link', { name: 'hero.skills' }).getAttribute('href')).toBe('#skills');
    expect(screen.getByRole('link', { name: 'contact.title' }).getAttribute('href')).toBe('#contact');
  });

  it('renders the diorama image as decorative (aria-hidden)', () => {
    render(<HeroSection />);

    // Image is decorative — hidden from accessibility tree, no accessible name
    const img = document.querySelector<HTMLImageElement>('img[aria-hidden="true"]');
    expect(img).toBeTruthy();
  });
});
