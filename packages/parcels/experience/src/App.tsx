import React from 'react';
import { useTranslation } from 'react-i18next';

import '@grasdouble/slm_shared/portfolio-i18n';

import { Container, Stack, Text } from '@grasdouble/lufa_design-system';
import { usePageSeo } from '@grasdouble/slm_shared';
import { PORTFOLIO_NAME, PortfolioPage } from '@grasdouble/slm_shared/portfolio';
import { getPortfolioPath } from '@grasdouble/slm_shared/portfolio-routes';

import { ExperienceSection } from './components/ExperienceSection/ExperienceSection';
import { ResponsibilitiesSection } from './components/ResponsibilitiesSection/ResponsibilitiesSection';

import './Experience.css';

const section = 'experience';
const headingId = 'experience-title';

function App() {
  const { t } = useTranslation('portfolio');
  const title = t('experience.title');

  usePageSeo({
    title: `${title} — ${PORTFOLIO_NAME}`,
    description: t('portfolio.descriptions.experience'),
    url: `https://sebastien-lemouillour.fr${getPortfolioPath(section)}`,
  });

  return (
    <PortfolioPage section={section} title={title} headingId={headingId}>
      <ExperienceSection headingId={headingId} />
      <ResponsibilitiesSection />
      <Container as="section" size="lg" aria-labelledby="portfolio-personal-title">
        <Stack direction="vertical" spacing="compact">
          <Text id="portfolio-personal-title" as="h2" variant="h4" weight="bold">
            {t('portfolio.personal')}
          </Text>
          <Text as="p">{t('hero.personal')}</Text>
        </Stack>
      </Container>
    </PortfolioPage>
  );
}

export default App;
