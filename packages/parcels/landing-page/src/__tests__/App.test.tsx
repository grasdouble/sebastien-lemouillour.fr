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
  Card: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Cluster: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Link: ({ children, href }: React.PropsWithChildren<{ href: string }>) => <a href={href}>{children}</a>,
  Stack: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Text: ({ children, as: As = 'span', id }: React.PropsWithChildren<{ as?: React.ElementType; id?: string }>) => (
    <As id={id}>{children}</As>
  ),
}));
vi.mock('../components/sections/HeroSection/HeroSection', () => ({
  HeroSection: () => <section data-testid="hero-section" />,
}));
vi.mock('../components/sections/SectionDivider/SectionDivider', () => ({
  SectionDivider: () => <hr />,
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
  afterEach(cleanup);
  beforeEach(() => {
    usePageSeo.mockReset();
  });

  it('renders all main sections', async () => {
    const { default: App } = await import('../App');
    render(<App />);

    expect(screen.getByTestId('hero-section')).toBeTruthy();
    expect(screen.getByTestId('responsibilities-section')).toBeTruthy();
    expect(screen.getByTestId('experience-section')).toBeTruthy();
    expect(screen.getByTestId('featured-work-section')).toBeTruthy();
    expect(screen.getByTestId('contact-section')).toBeTruthy();
    expect(screen.getByRole('region', { name: 'skills.title' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'footer.top' }).getAttribute('href')).toBe('#hero');
    expect(screen.getByRole('link', { name: 'footer.source' }).getAttribute('href')).toBe(
      'https://github.com/grasdouble/sebastien-lemouillour.fr'
    );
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
