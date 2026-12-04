import React from 'react';
import { useTranslation } from 'react-i18next';

import type { StudioSection } from '@grasdouble/slm_shared/portfolio-routes';
import { Cluster, Link } from '@grasdouble/lufa_design-system';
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
          <Link href={STUDIO_HOME_PATH} variant="plain">
            <span aria-hidden="true">←</span> <span className="studio-nav-label">{t('studio.home')}</span>
          </Link>
        )}
        {STUDIO_SECTIONS.map((section) => (
          <Link
            key={section}
            href={getStudioPath(section)}
            variant="plain"
            aria-current={current === section ? 'page' : undefined}
          >
            <span aria-hidden="true">/</span> <span className="studio-nav-label">{t(studioLabels[section])}</span>
          </Link>
        ))}
      </Cluster>
    </nav>
  );
}
