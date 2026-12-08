import React from 'react';

import { Container, Text } from '@grasdouble/lufa_design-system';

import type { PortfolioSection } from '../portfolioStyle';
import { PortfolioFooter } from './PortfolioFooter';
import { PortfolioNavigation } from './PortfolioNavigation';

export type PortfolioPageProps = {
  section: PortfolioSection;
  title: string;
  headingId: string;
  children: React.ReactNode;
};

export function PortfolioPage({ section, title, headingId, children }: PortfolioPageProps) {
  return (
    <div id="lufa-home">
      <div className="portfolio-page-header">
        <PortfolioNavigation current={section} />
      </div>
      <main id="hero" tabIndex={-1} aria-label={title} className="portfolio-main">
        <Container as="header" size="lg" className="portfolio-page-title">
          <Text id={headingId} as="h1" variant="h1" weight="bold" align="left">
            {title}
          </Text>
        </Container>
        <div className="portfolio-content">{children}</div>
      </main>
      <PortfolioFooter />
    </div>
  );
}
