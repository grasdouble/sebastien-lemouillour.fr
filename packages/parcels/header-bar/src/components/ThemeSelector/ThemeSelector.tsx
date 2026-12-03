import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { getPortfolioStyle, PORTFOLIO_PATHS, PORTFOLIO_STYLES } from '@grasdouble/slm_shared/portfolio-routes';

import styles from './ThemeSelector.module.css';

export function ThemeSelector() {
  const { t } = useTranslation('header-bar');
  const current = getPortfolioStyle(window.location.pathname);
  const label = t('style.label');
  const activeLabel = current ? t(`style.${current}`) : undefined;
  const disclosure = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const element = disclosure.current;
    if (!element) return;

    const closeOutside = (event: PointerEvent) => {
      if (element.open && event.target instanceof Node && !element.contains(event.target)) element.open = false;
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !element.open) return;
      element.open = false;
      element.querySelector('summary')?.focus();
    };

    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  return (
    <details ref={disclosure} className={styles.switcher} data-portfolio-switcher="">
      <summary aria-label={activeLabel ? `${label} — ${activeLabel}` : label}>{activeLabel ?? label}</summary>
      <nav className={styles.options} aria-label={label}>
        {PORTFOLIO_STYLES.map((style) => (
          <a key={style} href={PORTFOLIO_PATHS[style]} aria-current={current === style ? 'true' : undefined}>
            {t(`style.${style}`)}
          </a>
        ))}
      </nav>
    </details>
  );
}
