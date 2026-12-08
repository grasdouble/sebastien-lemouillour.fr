import type { LifeCycles, SingleSpaCustomEventDetail } from 'single-spa';
import { addErrorHandler, registerApplication, start } from 'single-spa';

import { initializeGoogleAnalytics } from '@grasdouble/slm_shared';
import { isPortfolioPath } from '@grasdouble/slm_shared/portfolio-routes';

import './i18n';
import './portfolio/base.css';

import { showStartupError } from './bootstrap';
import { hideLoader, loaderPreview, showLoader } from './loader';
import { PARCELS } from './parcels';
import { installPortfolioNavigation } from './portfolio/navigation';

if (isPortfolioPath(window.location.pathname)) document.documentElement.dataset.portfolioStyle = 'portfolio';

initializeGoogleAnalytics(import.meta.env.VITE_GOOGLE_ANALYTICS_ID);

window.addEventListener('single-spa:before-app-change', (event) => {
  const { oldUrl, newUrl } = (event as CustomEvent<SingleSpaCustomEventDetail>).detail;
  const staysInPortfolio =
    oldUrl !== newUrl && isPortfolioPath(new URL(oldUrl).pathname) && isPortfolioPath(new URL(newUrl).pathname);
  if (!staysInPortfolio) showLoader();
});

window.addEventListener('single-spa:app-change', () => {
  hideLoader();

  const documentRoot = document.documentElement;
  if (documentRoot.dataset.portfolioReady !== undefined) return;

  const container = document.getElementById('lufa-container');
  const hasStartupReveal =
    container?.querySelector('#lufa-home') &&
    getComputedStyle(container).animationName.split(',').includes('portfolio-startup-reveal');
  if (!container || !hasStartupReveal) {
    documentRoot.dataset.portfolioReady = '';
    return;
  }

  const markPortfolioReady = (event: AnimationEvent) => {
    if (event.target !== container || event.animationName !== 'portfolio-startup-reveal') return;
    container.removeEventListener('animationend', markPortfolioReady);
    documentRoot.dataset.portfolioReady = '';
  };
  container.addEventListener('animationend', markPortfolioReady);
});

const loadApp =
  (url: string): (() => Promise<LifeCycles>) =>
  () =>
    import(/* @vite-ignore */ url);

function buildActiveWhen(parcel: (typeof PARCELS)[number]): (location: Location) => boolean {
  if ('alwaysActive' in parcel) return () => true;
  const { path } = parcel;
  return ({ pathname }) => pathname === path || (path !== '/' && pathname === `${path}/`);
}

registerApplication({
  name: '@grasdouble/slm_loader-preview',
  app: () => Promise.resolve(loaderPreview),
  activeWhen: (location: Location) => location.pathname === '/loader',
});

for (const parcel of PARCELS) {
  registerApplication({
    name: `@grasdouble/slm_parcel_${parcel.name}`,
    app: loadApp(`@grasdouble/slm_parcel_${parcel.name}`),
    activeWhen: buildActiveWhen(parcel),
  });
}

addErrorHandler(() => showStartupError());

if (import.meta.env.DEV) {
  void import('./devtools');
}

installPortfolioNavigation();
start();
