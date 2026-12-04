import React from 'react';
import { useTranslation } from 'react-i18next';

import { Container, Stack, Text } from '@grasdouble/lufa_design-system';
import { PORTFOLIO_NAME } from '@grasdouble/slm_shared/portfolio';

import { StudioNavigation } from '../../../StudioNavigation';
import styles from './HeroSection.module.css';

const nameBreak = PORTFOLIO_NAME.lastIndexOf(' ');
const namePrefix = PORTFOLIO_NAME.slice(0, nameBreak);
const nameEnd = PORTFOLIO_NAME.slice(nameBreak + 1);

function replayLogo(event: React.PointerEvent<SVGSVGElement>) {
  if (event.pointerType !== 'mouse') return;

  const logo = event.currentTarget;
  const strokes = logo.getAnimations({ subtree: true });
  if (strokes.length === 0 || strokes.some((stroke) => stroke.playState !== 'finished')) return;

  let firstStroke = Infinity;
  for (const stroke of strokes) {
    firstStroke = Math.min(firstStroke, stroke.effect?.getTiming().delay ?? 0);
  }
  logo.setAttribute('data-logo-replay', '');

  // Skip the opening pause while keeping the stagger between strokes.
  for (const stroke of strokes) {
    stroke.currentTime = firstStroke;
    stroke.play();
  }
}

export function HeroSection() {
  const { t } = useTranslation('landing-page');

  return (
    <Container size="lg" className={styles['hero-layout']} data-portfolio-hero-layout="">
      <Stack direction="vertical" spacing="comfortable" align="start" data-portfolio-hero-copy="">
        <Text as="h1" variant="h1" weight="medium">
          {namePrefix}{' '}
          <span className={styles['hero-name-end']}>
            {nameEnd}
            <svg
              aria-hidden="true"
              className={styles['hero-logo']}
              viewBox="0 0 48 48"
              width="48"
              height="48"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              onPointerEnter={replayLogo}
            >
              <path d="m16 18-7 6 7 6" pathLength="1" />
              <path d="m28 13-8 22" pathLength="1" />
              <path d="m32 18 7 6-7 6" pathLength="1" data-studio-wave-source="" />
            </svg>
          </span>
        </Text>
        <Text as="p" variant="body-large" data-portfolio-role="">
          {t('hero.subtitle')}
        </Text>
        <StudioNavigation />
      </Stack>
    </Container>
  );
}
