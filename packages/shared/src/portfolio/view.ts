import type { ComponentType } from 'react';
import { createElement, useEffect } from 'react';
import { flushSync } from 'react-dom';
import type { Root } from 'react-dom/client';
import { createRoot } from 'react-dom/client';

const monthFormatters: Partial<Record<'en' | 'fr', Intl.DateTimeFormat>> = {};

export const PORTFOLIO_NAME = 'Sébastien Le Mouillour';

export function formatPortfolioMonth(value: string, language: string): string {
  const locale = language.startsWith('fr') ? 'fr' : 'en';
  const formatter = (monthFormatters[locale] ??= new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }));
  return formatter.format(new Date(`${value}-01T00:00:00Z`));
}

export function usePortfolioFragment() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);
}

export function createPortfolioParcel(App: ComponentType) {
  let root: Root | undefined;
  return {
    bootstrap: () => Promise.resolve(),
    mount: () => {
      const container = document.getElementById('lufa-container');
      if (!container) return Promise.reject(new Error('Portfolio container not found'));
      const view = createRoot(container);
      root = view;
      // single-spa signals readiness as soon as mount resolves.
      flushSync(() => view.render(createElement(App)));
      return Promise.resolve();
    },
    unmount: () => {
      root?.unmount();
      root = undefined;
      return Promise.resolve();
    },
  };
}
