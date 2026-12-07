import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Container, Stack, Text } from '@grasdouble/lufa_design-system';
import { PORTFOLIO_CONTACT } from '@grasdouble/slm_shared/portfolio';

export function ContactSection({ headingId }: { headingId: string }) {
  const { t, i18n } = useTranslation('landing-page');
  const cvLanguage = i18n.resolvedLanguage?.startsWith('en') ? 'en' : 'fr';

  return (
    <Container id="contact" as="section" size="lg" aria-labelledby={headingId}>
      <Stack direction="vertical" spacing="comfortable">
        <Text as="p" variant="body-large" color="secondary">
          {t('contact.tagline')}
        </Text>
        <Stack direction="horizontal" spacing="compact" wrap justify="start">
          <Button
            as="a"
            href={PORTFOLIO_CONTACT.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            appearance="solid"
            variant="primary"
            size="md"
            iconLeft="user"
          >
            {t('contact.linkedin')}
          </Button>
          <Button
            as="a"
            href="https://github.com/noofreuuuh"
            target="_blank"
            rel="noopener noreferrer"
            appearance="outline"
            variant="neutral"
            size="md"
            iconLeft="external-link"
          >
            {t('contact.githubPersonal')}
          </Button>
          <Button
            as="a"
            href={PORTFOLIO_CONTACT.github}
            target="_blank"
            rel="noopener noreferrer"
            appearance="outline"
            variant="neutral"
            size="md"
            iconLeft="external-link"
          >
            {t('contact.githubPro')}
          </Button>
          <Button
            as="a"
            href={`/cv/${cvLanguage}.pdf`}
            download={`sebastien-le-mouillour-cv-${cvLanguage}.pdf`}
            appearance="outline"
            variant="primary"
            size="md"
          >
            {t('contact.downloadCv')}
          </Button>
        </Stack>
      </Stack>
    </Container>
  );
}
