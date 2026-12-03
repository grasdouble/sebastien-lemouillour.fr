import React from 'react';
import { useTranslation } from 'react-i18next';

import { Card, Container, Stack, Text } from '@grasdouble/lufa_design-system';

import styles from '../section.module.css';

const RESPONSIBILITIES = ['architecture', 'quality', 'teams'] as const;

export function ResponsibilitiesSection() {
  const { t } = useTranslation('landing-page');

  return (
    <Container
      id="responsibilities"
      as="section"
      size="lg"
      paddingBlock="spacious"
      aria-labelledby="responsibilities-title"
    >
      <Stack direction="vertical" spacing="comfortable">
        <Text id="responsibilities-title" as="h2" variant="h2" weight="bold">
          {t('responsibilities.title')}
        </Text>
        <div className={styles['responsibilities-grid']} data-portfolio-responsibilities="">
          {RESPONSIBILITIES.map((area) => (
            <Card key={area}>
              <Stack direction="vertical" spacing="compact" data-portfolio-responsibility="">
                <Text as="h3" variant="h4" weight="semibold">
                  {t(`responsibilities.${area}.title`)}
                </Text>
                <Text as="p" variant="body" color="secondary">
                  {t(`responsibilities.${area}.description`)}
                </Text>
              </Stack>
            </Card>
          ))}
        </div>
      </Stack>
    </Container>
  );
}
