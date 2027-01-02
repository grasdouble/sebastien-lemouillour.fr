import React from 'react';
import { useTranslation } from 'react-i18next';

import { Cluster, Link, Text } from '@grasdouble/lufa_design-system';

import { PORTFOLIO_NAME } from './view';

export function PortfolioFooter() {
  const { t } = useTranslation('portfolio');

  return (
    <footer className="portfolio-footer">
      <Cluster spacing="compact" align="center" justify="space-between">
        <Text as="p" variant="caption" color="secondary">
          &copy; {new Date().getFullYear()} {PORTFOLIO_NAME}
        </Text>
        <Cluster spacing="compact" align="center">
          <Link href="https://github.com/grasdouble/sebastien-lemouillour.fr" variant="underline">
            {t('footer.source')} <span aria-hidden="true">↗</span>
          </Link>
          {/* The measurement script opens its privacy window from this attribute. */}
          <Link href="#" variant="underline" data-patoune-privacy="">
            {t('footer.privacy')}
          </Link>
          <Link href="#hero" variant="underline">
            {t('footer.top')} <span aria-hidden="true">↑</span>
          </Link>
        </Cluster>
      </Cluster>
    </footer>
  );
}
