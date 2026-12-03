import React from 'react';
import { useTranslation } from 'react-i18next';

import { Container, Stack, Text } from '@grasdouble/lufa_design-system';
import { EARLIER_ROLES, INFOTEL, RECENT_MILESTONES } from '@grasdouble/slm_shared/portfolio';

import styles from './ExperienceSection.module.css';

function DateLabel({ value, format }: { value: string; format: Intl.DateTimeFormat }) {
  return <time dateTime={value}>{format.format(new Date(`${value}-01T00:00:00Z`))}</time>;
}

export function ExperienceSection() {
  const { t, i18n } = useTranslation('landing-page');
  const format = new Intl.DateTimeFormat(i18n.resolvedLanguage, { month: 'short', year: 'numeric', timeZone: 'UTC' });

  return (
    <Container id="experience" as="section" size="lg" paddingBlock="spacious" aria-labelledby="experience-title">
      <Stack direction="vertical" spacing="comfortable">
        <Text id="experience-title" as="h1" variant="h1" weight="bold">
          {t('experience.title')}
        </Text>
        <Text as="p" variant="body-large" color="secondary">
          {t('hero.intro')}
        </Text>
        <ol className={styles.timeline} aria-labelledby="experience-title" role="list">
          <li className={styles['timeline-item']}>
            <Stack direction="vertical" spacing="default">
              <Text as="h2" variant="h3" weight="semibold">
                Talend → Qlik
              </Text>
              <ol className={styles.milestones} role="list">
                {RECENT_MILESTONES.map(({ id, date }) => (
                  <li key={id} data-current={id === 'qlik' ? '' : undefined}>
                    <Text as="p" variant="caption" color="secondary" className={styles['milestone-date']}>
                      <DateLabel value={date} format={format} />{' '}
                      {id === 'qlik' && <span>{t('experience.present')}</span>}
                    </Text>
                    <Stack direction="vertical" spacing="tight">
                      <Text as="h3" variant="h5" weight="semibold">
                        {t(`experience.entries.${id}.role`)}
                      </Text>
                      <Text as="p" variant="body" color="secondary">
                        {t(`experience.entries.${id}.description`)}
                      </Text>
                    </Stack>
                  </li>
                ))}
              </ol>
            </Stack>
          </li>
          <li className={styles['timeline-item']}>
            <Stack direction="vertical" spacing="tight">
              <Text as="h2" variant="h4" weight="semibold">
                Infotel · {t('experience.entries.infotel.role')}
              </Text>
              <Text as="p" variant="caption" color="secondary">
                <DateLabel value={INFOTEL.start} format={format} /> — <DateLabel value={INFOTEL.end} format={format} />
              </Text>
              <Text as="p" variant="body" color="secondary">
                {t('experience.entries.infotel.description')}
              </Text>
            </Stack>
          </li>
        </ol>
        <details className={styles['older-experience']}>
          <summary>{t('experience.earlier')}</summary>
          <ol className={styles.timeline} role="list">
            {EARLIER_ROLES.map(({ id, company, start, end }) => (
              <li key={id} className={styles['timeline-item']}>
                <Stack direction="vertical" spacing="tight">
                  <Text as="h2" variant="h5" weight="semibold">
                    {company} · {t(`experience.entries.${id}.role`)}
                  </Text>
                  <Text as="p" variant="caption" color="secondary">
                    <DateLabel value={start} format={format} /> — <DateLabel value={end} format={format} />
                  </Text>
                  <Text as="p" variant="body" color="secondary">
                    {t(`experience.entries.${id}.description`)}
                  </Text>
                </Stack>
              </li>
            ))}
          </ol>
        </details>
      </Stack>
    </Container>
  );
}
