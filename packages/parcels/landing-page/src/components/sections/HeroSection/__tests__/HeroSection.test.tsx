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

    expect(screen.getByRole('heading', { name: 'Sébastien Le Mouillour', level: 1 })).toBeTruthy();
    expect(screen.getByText('hero.subtitle')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'hero.experience' }).getAttribute('href')).toBe('/studio/experience');
    expect(screen.getByRole('link', { name: 'hero.skills' }).getAttribute('href')).toBe('/studio/skills');
    expect(screen.getByRole('link', { name: 'studio.projects' }).getAttribute('href')).toBe('/studio/projects');
    expect(screen.getByRole('link', { name: 'contact.title' }).getAttribute('href')).toBe('/studio/contact');
  });

  it('keeps the decorative code mark out of the accessibility tree', () => {
    const { container } = render(<HeroSection />);
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });
});
