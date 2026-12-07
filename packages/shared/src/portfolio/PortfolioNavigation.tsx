import React from 'react';
import { useTranslation } from 'react-i18next';

import { Cluster, Link } from '@grasdouble/lufa_design-system';

import type { PortfolioSection } from '../portfolioStyle';
import { getPortfolioPath, PORTFOLIO_HOME_PATH, PORTFOLIO_SECTIONS } from '../portfolioStyle';

const portfolioLabels = {
  experience: 'hero.experience',
  skills: 'hero.skills',
  projects: 'portfolio.projects',
  contact: 'contact.title',
} as const satisfies Record<PortfolioSection, string>;

export function PortfolioNavigation({ current }: { current?: PortfolioSection }) {
  const { t } = useTranslation('portfolio');

  return (
    <nav className="portfolio-navigation" aria-label={t('hero.sectionIndex')}>
      <Cluster spacing="compact">
        {current && (
          <Link href={PORTFOLIO_HOME_PATH} variant="plain">
            <span aria-hidden="true">←</span> <span className="portfolio-nav-label">{t('portfolio.home')}</span>
          </Link>
        )}
        {PORTFOLIO_SECTIONS.map((section) => (
          <Link
            key={section}
            href={getPortfolioPath(section)}
            variant="plain"
            aria-current={current === section ? 'page' : undefined}
          >
            <span aria-hidden="true">/</span> <span className="portfolio-nav-label">{t(portfolioLabels[section])}</span>
          </Link>
        ))}
      </Cluster>
    </nav>
  );
}
