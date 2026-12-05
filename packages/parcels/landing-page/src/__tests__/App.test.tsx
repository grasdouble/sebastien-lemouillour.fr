import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const usePageSeo = vi.fn();

vi.mock('@grasdouble/slm_shared/portfolio-i18n', () => ({}));
vi.mock('@grasdouble/slm_shared', () => ({ usePageSeo }));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('@grasdouble/lufa_design-system', () => ({
  Box: ({ children, ...props }: React.PropsWithChildren<React.HTMLAttributes<HTMLDivElement>>) => (
    <div {...props}>{children}</div>
  ),
  Button: ({ children, href }: React.PropsWithChildren<{ href: string }>) => <a href={href}>{children}</a>,
  Card: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Cluster: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Container: ({
    children,
    as: As = 'div',
    id,
    'aria-labelledby': labelledBy,
    tabIndex,
    className,
  }: React.PropsWithChildren<{
    as?: React.ElementType;
    id?: string;
    'aria-labelledby'?: string;
    tabIndex?: number;
    className?: string;
  }>) => (
    <As id={id} aria-labelledby={labelledBy} tabIndex={tabIndex} className={className}>
      {children}
    </As>
  ),
  Link: ({ children, href }: React.PropsWithChildren<{ href: string }>) => <a href={href}>{children}</a>,
  Stack: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Text: ({ children, as: As = 'span', id }: React.PropsWithChildren<{ as?: React.ElementType; id?: string }>) => (
    <As id={id}>{children}</As>
  ),
}));
vi.mock('../components/sections/HeroSection/HeroSection', () => ({
  HeroSection: () => <section data-testid="hero-section" />,
}));
vi.mock('../components/sections/ResponsibilitiesSection/ResponsibilitiesSection', () => ({
  ResponsibilitiesSection: () => <section data-testid="responsibilities-section" />,
}));
vi.mock('../components/sections/ExperienceSection/ExperienceSection', () => ({
  ExperienceSection: () => <section data-testid="experience-section" />,
}));
vi.mock('../components/sections/FeaturedWorkSection/FeaturedWorkSection', () => ({
  FeaturedWorkSection: () => <section data-testid="featured-work-section" />,
}));
vi.mock('../components/sections/ContactSection/ContactSection', () => ({
  ContactSection: () => <section data-testid="contact-section" />,
}));

describe('App', () => {
  afterEach(() => {
    cleanup();
    window.history.replaceState(null, '', '/');
  });
  beforeEach(() => {
    usePageSeo.mockReset();
  });

  it('keeps content and footer off the Studio home', async () => {
    const { default: App } = await import('../App');
    render(<App />);

    expect(screen.getByTestId('hero-section')).toBeTruthy();
    expect(screen.queryByTestId('experience-section')).toBeNull();
    expect(screen.queryByTestId('featured-work-section')).toBeNull();
    expect(screen.queryByRole('contentinfo')).toBeNull();
  });

  it.each([
    ['/studio/experience', 'experience.title'],
    ['/studio/skills', 'skills.title'],
    ['/studio/projects', 'studio.projects'],
    ['/studio/contact', 'contact.title'],
  ] as const)('renders one shared page heading for %s', async (path, title) => {
    window.history.replaceState(null, '', path);
    const { default: App } = await import('../App');
    render(<App />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeTruthy();
    if (path === '/studio/skills') {
      expect(screen.getByRole('region', { name: title })).toBeTruthy();
    }
  });

  it('opens the projects view with its own metadata and only the relevant content', async () => {
    window.history.replaceState(null, '', '/studio/projects');
    const { default: App } = await import('../App');
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'studio.projects' })).toBeTruthy();
    expect(screen.getByTestId('featured-work-section')).toBeTruthy();
    expect(screen.queryByTestId('experience-section')).toBeNull();
    expect(screen.queryByTestId('hero-section')).toBeNull();
    expect(screen.getByRole('link', { name: 'footer.top' }).getAttribute('href')).toBe('#hero');
    expect(usePageSeo).toHaveBeenLastCalledWith({
      title: 'studio.projects — Sébastien Le Mouillour',
      description: 'studio.descriptions.projects',
      url: 'https://sebastien-lemouillour.fr/studio/projects',
    });
  });

  it('calls usePageSeo with the correct metadata', async () => {
    const { default: App } = await import('../App');
    render(<App />);

    expect(usePageSeo).toHaveBeenCalledWith({
      title: 'seo.title',
      description: 'seo.description',
      url: 'https://sebastien-lemouillour.fr',
    });
  });
});
