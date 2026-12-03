import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Card, Stack, Text } from '@grasdouble/lufa_design-system';
import { diorama, PORTFOLIO_NAME, PortfolioSkills } from '@grasdouble/slm_shared/portfolio';
import { PORTFOLIO_PATHS } from '@grasdouble/slm_shared/portfolio-routes';

const focusAreas = ['architecture', 'quality', 'teams'] as const;

export function SignalProfile() {
  const { t } = useTranslation('landing-page');

  return (
    <Stack direction="vertical" spacing="comfortable">
      <Card padding="md" radius="lg" shadow="none">
        <div className="signal-profile-identity">
          <Stack direction="vertical" spacing="compact">
            <p className="signal-kicker">{t('signal.kicker')}</p>
            <Text as="h2" variant="h3" weight="bold">
              {PORTFOLIO_NAME}
            </Text>
            <p className="signal-role">{t('hero.subtitle')}</p>
            <p>{t('hero.intro')}</p>
            <nav className="signal-profile-actions" aria-label={t('signal.profileLinks')}>
              <Button as="a" href={`${PORTFOLIO_PATHS.signal}/experience`} appearance="outline" variant="neutral">
                {t('hero.experience')}
              </Button>
              <Button as="a" href="#skills" appearance="outline" variant="neutral">
                {t('hero.skills')}
              </Button>
              <Button as="a" href={`${PORTFOLIO_PATHS.signal}/contact`} appearance="outline" variant="neutral">
                {t('contact.title')}
              </Button>
            </nav>
          </Stack>
          <img src={diorama} width={512} height={512} alt="" />
        </div>
      </Card>
      <Stack direction="vertical" spacing="compact">
        <Text as="h2" id="signal-focus-title" variant="h4">
          {t('responsibilities.title')}
        </Text>
        <ul className="signal-profile-focus" aria-labelledby="signal-focus-title" role="list">
          {focusAreas.map((area, index) => (
            <li key={area}>
              <Card padding="md" radius="md" shadow="none">
                <Stack direction="vertical" spacing="compact">
                  <span className="signal-kicker" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <Text as="h3" variant="h5" weight="semibold">
                    {t(`responsibilities.${area}.title`)}
                  </Text>
                  <p>{t(`responsibilities.${area}.description`)}</p>
                </Stack>
              </Card>
            </li>
          ))}
        </ul>
      </Stack>
      <PortfolioSkills />
      <Stack direction="vertical" spacing="compact" className="signal-profile-personal">
        <Text as="h2" variant="h4">
          {t('signal.personalTitle')}
        </Text>
        <p>{t('hero.personal')}</p>
      </Stack>
    </Stack>
  );
}
