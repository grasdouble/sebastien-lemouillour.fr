import React from 'react';
import { useTranslation } from 'react-i18next';

import { Container, Stack, Text } from '@grasdouble/lufa_design-system';

import '@grasdouble/slm_shared/portfolio-i18n';

import { PORTFOLIO_NAME, PortfolioFooter, usePortfolioFragment } from '@grasdouble/slm_shared/portfolio';
import { PORTFOLIO_PATHS, SIGNAL_SECTIONS } from '@grasdouble/slm_shared/portfolio-routes';

import { CareerJournal } from './CareerJournal';
import { GrasdoubleHandoff } from './GrasdoubleHandoff';
import { KitiaTerminalCapture, KitiaWalkthrough } from './KitiaWalkthrough';
import { SignalContact } from './SignalContact';
import { SignalProfile } from './SignalProfile';

import './App.css';

type View = 'hub' | (typeof SIGNAL_SECTIONS)[number];
const hub = PORTFOLIO_PATHS.signal;

const indexGroups = [
  { id: 'career', sections: ['profile', 'experience'] },
  { id: 'projects', sections: ['kitia', 'grasdouble'] },
  { id: 'connect', sections: ['contact'] },
] as const satisfies readonly { id: string; sections: readonly (typeof SIGNAL_SECTIONS)[number][] }[];

function App() {
  const { t } = useTranslation('landing-page');
  usePortfolioFragment();
  const path = window.location.pathname.replace(/\/$/, '');
  const view: View = SIGNAL_SECTIONS.find((section) => path === `${hub}/${section}`) ?? 'hub';
  const labels: Record<View, string> = {
    hub: t('signal.hub'),
    profile: t('signal.profile'),
    experience: t('experience.title'),
    kitia: 'Kitia',
    grasdouble: 'Grasdouble',
    contact: t('contact.title'),
  };
  const isIndex = view === 'hub';
  const sectionDirectory = (
    <nav className="signal-directory signal-sidebar" aria-label={t('hero.sectionIndex')}>
      <a className="signal-index-link" href={hub}>
        <span className="signal-number" aria-hidden="true">
          ←
        </span>
        {labels.hub}
      </a>
      <ol role="list">
        {SIGNAL_SECTIONS.map((key, index) => (
          <li key={key}>
            <a href={`${hub}/${key}`} aria-current={view === key ? 'page' : undefined}>
              <span className="signal-number" aria-hidden="true">
                0{index + 1}
              </span>
              <span className="signal-link-copy">{labels[key]}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );

  return (
    <div className="signal-page">
      <main id="signal-page">
        <Container size="xl" paddingBlock="comfortable">
          {isIndex ? (
            <section id="hero" className="signal-hub" aria-labelledby="signal-title" tabIndex={-1}>
              <div className="signal-intro">
                <Stack direction="vertical" spacing="compact">
                  <p className="signal-kicker">{t('signal.kicker')}</p>
                  <Text as="h1" id="signal-title" variant="h1" weight="bold">
                    {PORTFOLIO_NAME}
                  </Text>
                  <p className="signal-role">{t('hero.subtitle')}</p>
                </Stack>
                <p>{t('hero.intro')}</p>
              </div>
              <Stack direction="vertical" spacing="compact">
                <Text as="h2" variant="h4">
                  {labels.hub}
                </Text>
                <nav className="signal-directory signal-index" aria-label={t('hero.sectionIndex')}>
                  {indexGroups.map(({ id, sections }) => (
                    <section key={id} className={`signal-index-${id}`} aria-labelledby={`signal-index-${id}-title`}>
                      <Stack direction="vertical" spacing="compact">
                        <Text as="h3" id={`signal-index-${id}-title`} variant="h5" weight="semibold">
                          {t(`signal.indexGroups.${id}`)}
                        </Text>
                        <ul aria-labelledby={`signal-index-${id}-title`} role="list">
                          {sections.map((key) => (
                            <li key={key}>
                              <a
                                href={`${hub}/${key}`}
                                className={key === 'kitia' ? 'signal-index-feature' : undefined}
                                aria-labelledby={`signal-link-${key}`}
                                aria-describedby={`signal-link-${key}-description`}
                              >
                                <span className="signal-link-copy">
                                  <span id={`signal-link-${key}`}>{labels[key]}</span>
                                  <span id={`signal-link-${key}-description`}>{t(`signal.shortcuts.${key}`)}</span>
                                </span>
                                {key === 'kitia' && <KitiaTerminalCapture className="signal-entry-preview" alt="" />}
                                <span className="signal-link-arrow" aria-hidden="true">
                                  →
                                </span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </Stack>
                    </section>
                  ))}
                </nav>
              </Stack>
            </section>
          ) : (
            <div className="signal-view">
              {sectionDirectory}
              <section className="signal-panel" aria-labelledby="signal-view-title">
                <Text as="h1" id="signal-view-title" variant="h1" weight="bold">
                  {labels[view]}
                </Text>
                {view === 'profile' && <SignalProfile />}
                {view === 'experience' && <CareerJournal />}
                {view === 'kitia' && <KitiaWalkthrough />}
                {view === 'grasdouble' && <GrasdoubleHandoff />}
                {view === 'contact' && <SignalContact />}
              </section>
            </div>
          )}
        </Container>
      </main>
      <PortfolioFooter returnToIndex={!isIndex} />
    </div>
  );
}

export default App;
