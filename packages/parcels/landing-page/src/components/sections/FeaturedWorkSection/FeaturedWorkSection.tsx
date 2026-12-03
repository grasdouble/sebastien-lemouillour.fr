import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Card, Container, Stack, Text } from '@grasdouble/lufa_design-system';
import { grasdoublePanda, kitiaCatalog } from '@grasdouble/slm_shared/portfolio';

import { SectionDivider } from '../SectionDivider/SectionDivider';
import styles from './FeaturedWorkSection.module.css';

export function FeaturedWorkSection() {
  const { t } = useTranslation('landing-page');

  return (
    <>
      <Container id="kitia" as="section" size="lg" paddingBlock="spacious" aria-labelledby="kitia-title">
        <Stack direction="vertical" spacing="comfortable">
          <Stack direction="vertical" spacing="compact" align="start" className={styles['case-intro']}>
            <Text
              as="p"
              variant="label"
              fontFamily="code"
              weight="semibold"
              transform="uppercase"
              className={styles.accent}
            >
              {t('kitia.eyebrow')}
            </Text>
            <Text id="kitia-title" as="h2" variant="h2" weight="bold">
              Kitia
            </Text>
            <Text as="p" variant="body-large" color="secondary">
              {t('kitia.problem')}
            </Text>
          </Stack>
          <figure className={styles['case-preview']}>
            <img
              src={kitiaCatalog}
              width={1036}
              height={788}
              alt={t('kitia.imageAlt')}
              loading="lazy"
              decoding="async"
            />
            <Text as="figcaption" variant="caption" fontFamily="code">
              {t('studioProjects.preview')}
            </Text>
          </figure>
          <Stack direction="vertical" spacing="compact" align="start" className={styles['case-intro']}>
            <Text as="h3" variant="h4" weight="semibold">
              {t('studioProjects.decision')}
            </Text>
            <Text as="p" variant="body" color="secondary">
              {t('studioProjects.rationale')}
            </Text>
          </Stack>
          <ol className={styles.workflow} role="list">
            {(['find', 'review', 'install'] as const).map((step) => (
              <li key={step}>
                <Text as="span" variant="body" weight="semibold">
                  {t(`studioProjects.steps.${step}`)}
                </Text>
              </li>
            ))}
          </ol>
          <Button as="a" href="https://kitia.grasdouble.fr/" appearance="outline" variant="primary">
            {t('kitia.link')}
          </Button>
        </Stack>
      </Container>
      <SectionDivider />
      <Container id="grasdouble" as="section" size="lg" paddingBlock="spacious" aria-labelledby="grasdouble-title">
        <a href="https://grasdouble.fr/#projets" className={styles['catalog-link']} aria-labelledby="grasdouble-cta">
          <Card padding="sm" radius="lg">
            <div className={styles['catalog-layout']}>
              <Stack direction="vertical" spacing="compact" align="start" className={styles['catalog-copy']}>
                <Text as="p" variant="label" fontFamily="code" transform="uppercase" className={styles.accent}>
                  {t('studioProjects.catalogLabel')}
                </Text>
                <Text id="grasdouble-title" as="h2" variant="h2" weight="bold">
                  Grasdouble
                </Text>
                <Text as="p" variant="body" color="secondary">
                  {t('studioProjects.catalogDescription')}
                </Text>
                <Text id="grasdouble-cta" as="span" variant="body" weight="semibold" className={styles['catalog-cta']}>
                  {t('grasdouble.link')} <span aria-hidden="true">↗</span>
                </Text>
              </Stack>
              <div className={styles['catalog-art']} aria-hidden="true">
                <img src={grasdoublePanda} width={1240} height={620} alt="" loading="lazy" decoding="async" />
              </div>
            </div>
          </Card>
        </a>
      </Container>
    </>
  );
}
