import React from 'react';
import { useTranslation } from 'react-i18next';

import { Stack, Text } from '@grasdouble/lufa_design-system';
import { EARLIER_ROLES, formatPortfolioMonth, INFOTEL, RECENT_MILESTONES } from '@grasdouble/slm_shared/portfolio';

type CareerEntry = { id: string; company: string; start: string; end?: string };

const [current, ...talend] = RECENT_MILESTONES;
const previous: CareerEntry[] = [
  ...talend.map(({ id, date }) => ({ id, company: 'Talend', start: date })),
  { id: 'infotel', company: 'Infotel', ...INFOTEL },
];

function CareerEntries({ entries, labelledBy }: { entries: readonly CareerEntry[]; labelledBy: string }) {
  const { t, i18n } = useTranslation('landing-page');
  const language = i18n.resolvedLanguage ?? i18n.language;

  return (
    <ol className="signal-career-entries" aria-labelledby={labelledBy} role="list">
      {entries.map(({ id, company, start, end }) => (
        <li key={id}>
          <p className="signal-date">
            <time dateTime={start}>{formatPortfolioMonth(start, language)}</time>
            {end && (
              <>
                {' — '}
                <time dateTime={end}>{formatPortfolioMonth(end, language)}</time>
              </>
            )}
          </p>
          <Stack direction="vertical" spacing="tight">
            <Text as="p" variant="label" weight="semibold" className="signal-career-company">
              {company}
            </Text>
            <Text as="h3" variant="h5" weight="semibold">
              {t(`experience.entries.${id}.role`)}
            </Text>
            <p>{t(`experience.entries.${id}.description`)}</p>
          </Stack>
        </li>
      ))}
    </ol>
  );
}

export function CareerJournal() {
  const { t, i18n } = useTranslation('landing-page');
  const language = i18n.resolvedLanguage ?? i18n.language;

  return (
    <Stack id="experience" direction="vertical" spacing="comfortable">
      <div className="signal-career-current">
        <Stack direction="vertical" spacing="compact">
          <p className="signal-kicker">{t('signal.career.current')}</p>
          <Text as="h2" variant="h3" weight="bold">
            Qlik
          </Text>
          <p className="signal-role">{t('hero.subtitle')}</p>
          <p>{t(`experience.entries.${current.id}.description`)}</p>
        </Stack>
        <p className="signal-date">
          <time dateTime={current.date}>{formatPortfolioMonth(current.date, language)}</time>
          {' — '}
          {t('experience.present')}
        </p>
      </div>
      <Stack direction="vertical" spacing="compact">
        <Text as="h2" id="signal-career-previous" variant="h4">
          {t('signal.career.previous')}
        </Text>
        <CareerEntries entries={previous} labelledBy="signal-career-previous" />
      </Stack>
      <Stack direction="vertical" spacing="compact">
        <Text as="h2" id="signal-career-archive" variant="h4">
          {t('signal.career.archive')}
        </Text>
        <details className="signal-earlier">
          <summary>{t('experience.earlier')}</summary>
          <CareerEntries entries={EARLIER_ROLES} labelledBy="signal-career-archive" />
        </details>
      </Stack>
    </Stack>
  );
}
