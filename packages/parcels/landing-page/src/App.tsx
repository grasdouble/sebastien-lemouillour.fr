import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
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
  motion?: 'down' | 'up' | 'across' | 'snapshot';
};

const titles = {
  experience: 'experience.title',
  skills: 'skills.title',
  projects: 'studio.projects',
  contact: 'contact.title',
} as const satisfies Record<StudioSection, string>;

const pageHeadingIds = {
  experience: 'experience-title',
  skills: 'portfolio-skills-title',
  projects: 'studio-projects-title',
  contact: 'contact-title',
} as const satisfies Record<StudioSection, string>;

function getDirection(from: StudioSection | undefined, to: StudioSection | undefined) {
  return !from ? 'down' : !to ? 'up' : 'across';
}

function App() {
  const { t } = useTranslation('landing-page');
  const [{ section, motion }, setLocation] = useState<StudioLocation>(() => ({
    section: getStudioSection(window.location.pathname),
  }));
  const mainRef = useRef<HTMLElement>(null);
  const transitionRef = useRef<ViewTransition | null>(null);

  function showSection(next: StudioSection | undefined, snapshot = false) {
    setLocation((previous) =>
      previous.section === next
        ? previous
        : { section: next, motion: snapshot ? 'snapshot' : getDirection(previous.section, next) }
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
    const visit = (snapshot: boolean) => {
      window.history.pushState(null, '', link.href);
      showSection(next, snapshot);
    };

    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      visit(false);
      return;
    }

    transitionRef.current?.skipTransition();
    const scene = event.currentTarget;
    const from = window.location.href;
    scene.dataset.studioTransition = getDirection(section, next);
    const transition = document.startViewTransition(() => {
      if (transitionRef.current === transition && window.location.href === from) {
        flushSync(() => visit(true));
      }
    });
    transitionRef.current = transition;

    const cleanup = () => {
      if (transitionRef.current !== transition) return;
      transitionRef.current = null;
      delete scene.dataset.studioTransition;
    };
    void transition.finished.then(cleanup, cleanup);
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
        data-studio-motion={motion === 'snapshot' ? undefined : motion}
        data-studio-home={section ? undefined : ''}
      >
        {section && (
          <Container as="header" size="lg" className="studio-page-title">
            <Text id={pageHeadingIds[section]} as="h1" variant="h1" weight="bold" align="left">
              {title}
            </Text>
          </Container>
        )}

        {section ? (
          <div className="portfolio-content">
            {section === 'experience' && (
              <>
                <ExperienceSection headingId={pageHeadingIds.experience} />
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
            {section === 'skills' && <PortfolioSkills headingId={pageHeadingIds.skills} />}
            {section === 'projects' && <FeaturedWorkSection />}
            {section === 'contact' && <ContactSection headingId={pageHeadingIds.contact} />}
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
