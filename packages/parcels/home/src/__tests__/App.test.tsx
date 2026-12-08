import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const usePageSeo = vi.fn();

vi.mock('@grasdouble/slm_shared/portfolio-i18n', () => ({}));
vi.mock('@grasdouble/slm_shared', () => ({ usePageSeo }));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../components/sections/HeroSection/HeroSection', () => ({
  HeroSection: () => <section data-testid="hero-section" />,
}));

describe('App', () => {
  afterEach(cleanup);
  beforeEach(() => {
    usePageSeo.mockReset();
  });

  it('renders the Portfolio home without a section footer', async () => {
    const { default: App } = await import('../App');
    render(<App />);

    expect(screen.getByTestId('hero-section')).toBeTruthy();
    expect(screen.queryByRole('contentinfo')).toBeNull();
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
