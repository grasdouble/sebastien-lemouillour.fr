import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Card, Container, Stack, Text } from '@grasdouble/lufa_design-system';
import { grasdoublePanda, kitiaCatalog } from '@grasdouble/slm_shared/portfolio';

import lexigridPreview from '../../../assets/lexigrid.webp?inline';
import maPositionGpsPreview from '../../../assets/ma-position-gps.webp?inline';
import waitWhatPreview from '../../../assets/wait-what.webp?inline';
import { SectionDivider } from '../SectionDivider/SectionDivider';
import styles from './FeaturedWorkSection.module.css';

const featuredProjects = [
  {
    id: 'kitia',
    name: 'Kitia',
    href: 'https://kitia.grasdouble.fr/',
    preview: kitiaCatalog,
    width: 1036,
    height: 788,
  },
  {
    id: 'wait-what',
    name: 'Wait What?',
    href: 'https://waitwhat.grasdouble.fr/',
    preview: waitWhatPreview,
    width: 1080,
    height: 480,
  },
  {
    id: 'ma-position-gps',
    name: 'Ma Position GPS',
    href: 'https://www.mapositiongps.fr/',
    preview: maPositionGpsPreview,
    width: 960,
    height: 506,
  },
  {
    id: 'lexigrid',
    name: 'LexiGrid',
    href: 'https://lexigrid.grasdouble.fr/',
    preview: lexigridPreview,
    width: 1080,
    height: 490,
  },
] as const;

const featuredCards = [
  ...featuredProjects,
  {
    id: 'grasdouble',
    name: 'Grasdouble',
    href: 'https://grasdouble.fr/#projets',
    preview: grasdoublePanda,
    width: 1240,
    height: 620,
  },
] as const;

export function FeaturedWorkSection() {
  const { t } = useTranslation('landing-page');

  return (
    <>
      <Container as="section" size="lg" aria-labelledby="featured-projects-title">
        <Stack direction="vertical" spacing="comfortable">
          <Text id="featured-projects-title" as="h2" variant="h2" weight="bold">
            {t('studioProjects.featuredTitle')}
          </Text>
          <ul className={styles['featured-grid']} role="list">
            {featuredCards.map(({ id, name, href, preview, width, height }) => (
              <li
                key={id}
                id={id === 'grasdouble' ? id : undefined}
                className={id === 'grasdouble' ? styles.catalog : undefined}
              >
                <a
                  href={id === 'grasdouble' ? href : `#${id}`}
                  aria-labelledby={`${id}-card-title`}
                  className={styles['project-link']}
                >
                  <Card padding="sm" radius="lg">
                    <div className={styles['card-layout']}>
                      <img
                        className={styles['project-preview']}
                        src={preview}
                        width={width}
                        height={height}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                      <Stack direction="vertical" spacing="compact">
                        <Text id={`${id}-card-title`} as="h3" variant="h4" weight="semibold">
                          {name}
                        </Text>
                        <Text as="p" variant="body" color="secondary">
                          {t(
                            id === 'grasdouble'
                              ? 'studioProjects.catalogDescription'
                              : `studioProjects.cases.${id}.summary`
                          )}
                        </Text>
                      </Stack>
                    </div>
                  </Card>
                </a>
              </li>
            ))}
          </ul>
        </Stack>
      </Container>
      {featuredProjects.map(({ id, name, href, preview, width, height }) => {
        const copy = `studioProjects.cases.${id}` as const;
        const titleId = `${id}-title`;

        return (
          <React.Fragment key={id}>
            <SectionDivider />
            <Container id={id} as="section" size="lg" aria-labelledby={titleId} tabIndex={-1}>
              <Stack direction="vertical" spacing="comfortable">
                <Stack direction="vertical" spacing="compact" align="start" className={styles['case-intro']}>
                  <Text id={titleId} as="h2" variant="h2" weight="bold">
                    {name}
                  </Text>
                  <Text as="p" variant="body-large" color="secondary">
                    {t(`${copy}.summary`)}
                  </Text>
                </Stack>
                <figure className={styles['case-preview']}>
                  <img
                    src={preview}
                    width={width}
                    height={height}
                    alt={t(`${copy}.imageAlt`)}
                    loading="lazy"
                    decoding="async"
                  />
                  <Text as="figcaption" variant="caption" fontFamily="code">
                    {t(`${copy}.caption`)}
                  </Text>
                </figure>
                <Stack direction="vertical" spacing="compact" align="start" className={styles['case-intro']}>
                  <Text as="h3" variant="h4" weight="semibold">
                    {t(`${copy}.decision`)}
                  </Text>
                  <Text as="p" variant="body" color="secondary">
                    {t(`${copy}.rationale`)}
                  </Text>
                </Stack>
                <ol className={styles.workflow} role="list">
                  {[0, 1, 2].map((step) => (
                    <li key={step}>
                      <Text as="span" variant="body" weight="semibold">
                        {t(`${copy}.steps.${step}`)}
                      </Text>
                    </li>
                  ))}
                </ol>
                <Button as="a" href={href} appearance="outline" variant="primary">
                  {t('studioProjects.visit', { name })}
                </Button>
              </Stack>
            </Container>
          </React.Fragment>
        );
      })}
    </>
  );
}
