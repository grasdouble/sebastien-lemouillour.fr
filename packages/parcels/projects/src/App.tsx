import React from 'react';
import { useTranslation } from 'react-i18next';

import '@grasdouble/slm_shared/portfolio-i18n';

import { usePageSeo } from '@grasdouble/slm_shared';
import { PORTFOLIO_NAME, PortfolioPage } from '@grasdouble/slm_shared/portfolio';
import { getPortfolioPath } from '@grasdouble/slm_shared/portfolio-routes';

import { FeaturedWorkSection } from './components/FeaturedWorkSection/FeaturedWorkSection';

const headingId = 'portfolio-projects-title';
const section = 'projects';

function App() {
  const { t } = useTranslation('portfolio');
  const title = t('portfolio.projects');

  usePageSeo({
    title: `${title} — ${PORTFOLIO_NAME}`,
    description: t('portfolio.descriptions.projects'),
    url: `https://sebastien-lemouillour.fr${getPortfolioPath(section)}`,
  });

  return (
    <PortfolioPage section={section} title={title} headingId={headingId}>
      <FeaturedWorkSection />
    </PortfolioPage>
  );
}

export default App;
