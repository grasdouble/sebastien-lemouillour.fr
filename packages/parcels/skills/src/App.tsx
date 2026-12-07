import React from 'react';
import { useTranslation } from 'react-i18next';

import '@grasdouble/slm_shared/portfolio-i18n';

import { usePageSeo } from '@grasdouble/slm_shared';
import { PORTFOLIO_NAME, PortfolioPage } from '@grasdouble/slm_shared/portfolio';
import { getPortfolioPath } from '@grasdouble/slm_shared/portfolio-routes';

import { PortfolioSkills } from './PortfolioSkills';

import './Skills.css';

const section = 'skills';
const headingId = 'portfolio-skills-title';

function App() {
  const { t } = useTranslation('portfolio');
  const title = t('skills.title');

  usePageSeo({
    title: `${title} — ${PORTFOLIO_NAME}`,
    description: t('portfolio.descriptions.skills'),
    url: `https://sebastien-lemouillour.fr${getPortfolioPath(section)}`,
  });

  return (
    <PortfolioPage section={section} title={title} headingId={headingId}>
      <PortfolioSkills headingId={headingId} />
    </PortfolioPage>
  );
}

export default App;
