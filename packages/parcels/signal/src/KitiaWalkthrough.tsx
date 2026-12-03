import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Stack, Text } from '@grasdouble/lufa_design-system';
import { kitiaCatalog } from '@grasdouble/slm_shared/portfolio';

const steps = ['search', 'review', 'install'] as const;

export function KitiaTerminalCapture({ alt, className }: { alt: string; className?: string }) {
  return <img className={className} src={kitiaCatalog} width={1036} height={788} alt={alt} />;
}

export function KitiaWalkthrough() {
  const { t } = useTranslation('landing-page');

  return (
    <Stack id="kitia" direction="vertical" spacing="comfortable" align="start">
      <Stack direction="vertical" spacing="compact">
        <p className="signal-kicker">{t('kitia.eyebrow')}</p>
        <p>{t('kitia.problem')}</p>
      </Stack>
      <section className="signal-walkthrough" aria-labelledby="signal-walkthrough-title">
        <Text as="h2" id="signal-walkthrough-title" variant="h4">
          {t('signal.kitia.title')}
        </Text>
        <figure className="signal-terminal">
          <div className="signal-terminal-image">
            <KitiaTerminalCapture alt={t('kitia.imageAlt')} />
            {steps.map((step) => (
              <span className="signal-terminal-marker" data-marker={step} key={step} aria-hidden="true" />
            ))}
          </div>
          <Text as="figcaption" variant="caption" fontFamily="code">
            {t('signal.kitia.caption')}
          </Text>
        </figure>
        <Stack direction="vertical" spacing="tight" className="signal-walkthrough-steps">
          {steps.map((step, index) => (
            <details key={step} name="signal-kitia-step" data-step={step} open={index === 0}>
              <summary>
                <span className="signal-number" aria-hidden="true">
                  0{index + 1}
                </span>{' '}
                {t(`signal.kitia.steps.${step}.title`)}
              </summary>
              <p>{t(`signal.kitia.steps.${step}.description`)}</p>
            </details>
          ))}
        </Stack>
      </section>
      <Button as="a" href="https://kitia.grasdouble.fr/" appearance="solid" variant="primary">
        {t('kitia.link')} <span aria-hidden="true">↗</span>
      </Button>
    </Stack>
  );
}
