import React from 'react';
import { useTranslation } from 'react-i18next';

import '@grasdouble/slm_shared/portfolio-i18n';

import { usePageSeo } from '@grasdouble/slm_shared';
import { PORTFOLIO_NAME, PortfolioPage } from '@grasdouble/slm_shared/portfolio';
import { getPortfolioPath } from '@grasdouble/slm_shared/portfolio-routes';

import { ContactSection } from './ContactSection';

import './Contact.css';

const headingId = 'contact-title';
const section = 'contact';

function App() {
  const { t } = useTranslation('portfolio');
  const title = t('contact.title');

  usePageSeo({
    title: `${title} — ${PORTFOLIO_NAME}`,
    description: t('portfolio.descriptions.contact'),
    url: `https://sebastien-lemouillour.fr${getPortfolioPath(section)}`,
  });

  return (
    <PortfolioPage section={section} title={title} headingId={headingId}>
      <ContactSection headingId={headingId} />
    </PortfolioPage>
  );
}

export default App;
