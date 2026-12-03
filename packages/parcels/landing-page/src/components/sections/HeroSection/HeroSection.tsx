import React from 'react';
import { useTranslation } from 'react-i18next';

import { Box, Button, Cluster, Container, Stack, Text } from '@grasdouble/lufa_design-system';
import { diorama, dioramaMobile, PORTFOLIO_NAME } from '@grasdouble/slm_shared/portfolio';

import styles from './HeroSection.module.css';

export function HeroSection() {
  const { t } = useTranslation('landing-page');

  return (
    <Box id="hero" as="section" tabIndex={-1} className={styles['section-hero']}>
      <Container size="lg" className={styles['hero-layout']} data-portfolio-hero-layout="">
        <Stack direction="vertical" spacing="comfortable" align="start" data-portfolio-hero-copy="">
          <Stack direction="vertical" spacing="compact">
            <Text as="h1" variant="h1" weight="bold">
              {PORTFOLIO_NAME}
            </Text>
            <Text as="p" variant="h4" weight="semibold" color="secondary" data-portfolio-role="">
              {t('hero.subtitle')}
            </Text>
          </Stack>
          <Text as="p" variant="body-large" color="secondary">
            {t('hero.intro')}
          </Text>
          <Text as="p" variant="body" color="secondary">
            {t('hero.personal')}
          </Text>
          <Cluster spacing="compact" data-portfolio-hero-actions="">
            <Button as="a" href="#experience" appearance="outline" variant="neutral">
              {t('hero.experience')}
            </Button>
            <Button as="a" href="#skills" appearance="outline" variant="neutral">
              {t('hero.skills')}
            </Button>
            <Button as="a" href="#contact" appearance="outline" variant="neutral">
              {t('contact.title')}
            </Button>
          </Cluster>
        </Stack>
        <img
          src={diorama}
          srcSet={`${dioramaMobile} 320w, ${diorama} 512w`}
          sizes="(max-width: 34rem) 96px, 112px"
          width={512}
          height={512}
          alt=""
          aria-hidden="true"
          className={styles['hero-logo']}
          data-portfolio-diorama=""
        />
      </Container>
    </Box>
  );
}
