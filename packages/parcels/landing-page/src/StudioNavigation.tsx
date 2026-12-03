import React from 'react';
import { useTranslation } from 'react-i18next';

import type { StudioSection } from '@grasdouble/slm_shared/portfolio-routes';
import { Button, Cluster } from '@grasdouble/lufa_design-system';
import { getStudioPath, STUDIO_HOME_PATH, STUDIO_SECTIONS } from '@grasdouble/slm_shared/portfolio-routes';

const studioLabels = {
  experience: 'hero.experience',
  skills: 'hero.skills',
  projects: 'studio.projects',
  contact: 'contact.title',
} as const satisfies Record<StudioSection, string>;

export function StudioNavigation({ current }: { current?: StudioSection }) {
  const { t } = useTranslation('landing-page');

  return (
    <nav className="studio-navigation" aria-label={t('hero.sectionIndex')}>
      <Cluster spacing="compact">
        {current && (
          <Button as="a" href={STUDIO_HOME_PATH} appearance="ghost" variant="neutral">
            <span aria-hidden="true">←</span> {t('studio.home')}
          </Button>
        )}
        {STUDIO_SECTIONS.map((section) => (
          <Button
            key={section}
            as="a"
            href={getStudioPath(section)}
            appearance="ghost"
            variant="neutral"
            aria-current={current === section ? 'page' : undefined}
          >
            <span aria-hidden="true">/</span> {t(studioLabels[section])}
          </Button>
        ))}
      </Cluster>
    </nav>
  );
}
