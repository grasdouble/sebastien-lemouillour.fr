import React from 'react';
import { useTranslation } from 'react-i18next';

import { Box } from '@grasdouble/lufa_design-system';

import '@grasdouble/slm_shared/portfolio-i18n';

import { usePageSeo } from '@grasdouble/slm_shared';
import { PortfolioFooter, PortfolioSkills, usePortfolioFragment } from '@grasdouble/slm_shared/portfolio';

import styles from './App.module.css';

import './Studio.css';

import {
  ContactSection,
  ExperienceSection,
  FeaturedWorkSection,
  HeroSection,
  ResponsibilitiesSection,
  SectionDivider,
} from './components';

function App() {
  const { t } = useTranslation('landing-page');
  usePortfolioFragment();

  usePageSeo({
    title: t('seo.title'),
    description: t('seo.description'),
    url: 'https://sebastien-lemouillour.fr',
  });

  return (
    <Box id="lufa-home" className={styles['lufa-home']}>
      <main className="portfolio-main">
        <HeroSection />
        <div className="portfolio-content">
          <ExperienceSection />
          <SectionDivider />
          <ResponsibilitiesSection />
          <SectionDivider />
          <PortfolioSkills />
          <SectionDivider />
          <FeaturedWorkSection />
          <SectionDivider />
          <ContactSection />
        </div>
      </main>
      <PortfolioFooter />
    </Box>
  );
}

export default App;
