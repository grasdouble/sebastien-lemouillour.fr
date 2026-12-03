import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Stack, Text } from '@grasdouble/lufa_design-system';

const githubProfiles = [
  { key: 'githubPersonal', handle: 'noofreuuuh' },
  { key: 'githubPro', handle: 'smouillour' },
] as const;

export function SignalContact() {
  const { t } = useTranslation('landing-page');

  return (
    <Stack id="contact" direction="vertical" spacing="comfortable">
      <Stack direction="vertical" align="start" spacing="default" className="signal-contact-primary">
        <p className="signal-kicker">LinkedIn</p>
        <Text as="h2" variant="h3" weight="bold">
          {t('signal.contact.message')}
        </Text>
        <p>{t('signal.contact.invitation')}</p>
        <Button as="a" href="https://www.linkedin.com/in/sebastienlemouillour/" appearance="solid" variant="primary">
          {t('contact.linkedin')} <span aria-hidden="true">↗</span>
        </Button>
      </Stack>
      <Stack direction="vertical" spacing="compact">
        <Text as="h2" id="signal-contact-code" variant="h4">
          {t('signal.contact.code')}
        </Text>
        <nav className="signal-directory signal-outbound" aria-labelledby="signal-contact-code">
          <ul role="list">
            {githubProfiles.map(({ key, handle }) => (
              <li key={key}>
                <a href={`https://github.com/${handle}`}>
                  <span className="signal-link-copy">
                    <span>{t(`contact.${key}`)}</span>
                    <code>@{handle}</code>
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
