import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Box, Container, Stack, Text } from '@grasdouble/lufa_design-system';

import '@grasdouble/slm_shared/portfolio-i18n';

import type { StudioSection } from '@grasdouble/slm_shared/portfolio-routes';
import { usePageSeo } from '@grasdouble/slm_shared';
import { PORTFOLIO_NAME, PortfolioFooter, PortfolioSkills } from '@grasdouble/slm_shared/portfolio';
import { getStudioPath, getStudioSection, STUDIO_HOME_PATH } from '@grasdouble/slm_shared/portfolio-routes';

import styles from './App.module.css';

import './Studio.css';

import {
  ContactSection,
  ExperienceSection,
  FeaturedWorkSection,
  HeroSection,
  ResponsibilitiesSection,
} from './components';
import { StudioNavigation } from './StudioNavigation';
import { StudioPointerField } from './StudioPointerField';

type StudioLocation = {
  section: StudioSection | undefined;
  motion?: 'down' | 'up' | 'across';
};

const titles = {
  experience: 'experience.title',
  skills: 'skills.title',
  projects: 'studio.projects',
  contact: 'contact.title',
} as const satisfies Record<StudioSection, string>;

function App() {
  const { t } = useTranslation('landing-page');
  const [{ section, motion }, setLocation] = useState<StudioLocation>(() => ({
    section: getStudioSection(window.location.pathname),
  }));
  const mainRef = useRef<HTMLElement>(null);

  function showSection(next: StudioSection | undefined) {
    setLocation((previous) =>
      previous.section === next
        ? previous
        : { section: next, motion: !previous.section ? 'down' : !next ? 'up' : 'across' }
    );
  }

  useEffect(() => {
    const onPopState = () => showSection(getStudioSection(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useLayoutEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (anchor) {
      document.getElementById(anchor)?.scrollIntoView();
    } else if (motion) {
      window.scrollTo(0, 0);
      mainRef.current?.focus({ preventScroll: true });
    }
  }, [section, motion]);

  function navigate(event: React.MouseEvent<HTMLElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('.studio-navigation a[href]');
    if (link?.origin !== window.location.origin) return;
    event.preventDefault();
    const next = getStudioSection(link.pathname);
    if (section === next) return;
    window.history.pushState(null, '', link.href);
    showSection(next);
  }

  const title = section ? t(titles[section]) : PORTFOLIO_NAME;
  const path = section ? getStudioPath(section) : STUDIO_HOME_PATH;
  usePageSeo({
    title: section ? `${title} — ${PORTFOLIO_NAME}` : t('seo.title'),
    description: section ? t(`studio.descriptions.${section}`) : t('seo.description'),
    url: `https://sebastien-lemouillour.fr${section ? path : ''}`,
  });

  return (
    <Box id="lufa-home" className={styles['lufa-home']} onClick={navigate}>
      {!section && <StudioPointerField />}
      {section && (
        <div className="studio-page-header">
          <StudioNavigation current={section} />
        </div>
      )}
      <main
        key={path}
        ref={mainRef}
        id="hero"
        tabIndex={-1}
        aria-label={title}
        className="portfolio-main"
        data-studio-motion={motion}
        data-studio-home={section ? undefined : ''}
      >
        {section ? (
          <div className="portfolio-content">
            {section === 'experience' && (
              <>
                <ExperienceSection />
                <ResponsibilitiesSection />
                <Container as="section" size="lg" aria-labelledby="studio-personal-title">
                  <Stack direction="vertical" spacing="compact">
                    <Text id="studio-personal-title" as="h2" variant="h4" weight="bold">
                      {t('studio.personal')}
                    </Text>
                    <Text as="p">{t('hero.personal')}</Text>
                  </Stack>
                </Container>
              </>
            )}
            {section === 'skills' && <PortfolioSkills />}
            {section === 'projects' && (
              <>
                <Container size="lg">
                  <Text as="h1" variant="h2" weight="bold">
                    {title}
                  </Text>
                </Container>
                <FeaturedWorkSection />
              </>
            )}
            {section === 'contact' && <ContactSection />}
          </div>
        ) : (
          <HeroSection />
        )}
      </main>
      {section && <PortfolioFooter />}
    </Box>
  );
}

export default App;
