import React from 'react';
import { useTranslation } from 'react-i18next';

import { Stack, Text } from '@grasdouble/lufa_design-system';
import { grasdoublePanda } from '@grasdouble/slm_shared/portfolio';

const destinations = [
  { id: 'catalog', domain: 'grasdouble.fr', href: 'https://grasdouble.fr/#projets' },
  { id: 'repositories', domain: 'github.com', href: 'https://github.com/orgs/grasdouble/repositories' },
] as const;

export function GrasdoubleHandoff() {
  const { t } = useTranslation('landing-page');

  return (
    <Stack id="grasdouble" direction="vertical" spacing="comfortable">
      <div className="signal-grasdouble-intro">
        <Stack direction="vertical" spacing="compact">
          <p className="signal-kicker">{t('signal.grasdouble.kicker')}</p>
          <p>{t('grasdouble.description')}</p>
        </Stack>
        <img src={grasdoublePanda} width={1240} height={620} alt="" />
      </div>
      <Stack direction="vertical" spacing="compact">
        <Text as="h2" id="signal-grasdouble-destinations" variant="h4">
          {t('signal.grasdouble.destinations')}
        </Text>
        <nav className="signal-directory signal-outbound" aria-labelledby="signal-grasdouble-destinations">
          <ul role="list">
            {destinations.map(({ id, domain, href }) => (
              <li key={id}>
                <a href={href} aria-labelledby={`gd-${id}-title`} aria-describedby={`gd-${id}-description`}>
                  <span className="signal-link-copy">
                    <span id={`gd-${id}-title`}>{t(`signal.grasdouble.${id}.title`)}</span>
                    <span id={`gd-${id}-description`}>{t(`signal.grasdouble.${id}.description`)}</span>
                    <code>{domain}</code>
                  </span>
                  <span className="signal-link-arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Stack>
    </Stack>
  );
}
