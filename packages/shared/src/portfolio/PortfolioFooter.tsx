import React from 'react';
import { useTranslation } from 'react-i18next';

import { Cluster, Link, Text } from '@grasdouble/lufa_design-system';

import { PORTFOLIO_PATHS } from '../portfolioStyle';
import { PORTFOLIO_NAME } from './view';

export function PortfolioFooter({ returnToIndex = false }: { returnToIndex?: boolean }) {
  const { t } = useTranslation('landing-page');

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
          <Link href={returnToIndex ? PORTFOLIO_PATHS.signal : '#hero'} variant="underline">
            {returnToIndex ? t('footer.index') : t('footer.top')}{' '}
            <span aria-hidden="true">{returnToIndex ? '←' : '↑'}</span>
          </Link>
        </Cluster>
      </Cluster>
    </footer>
  );
}
