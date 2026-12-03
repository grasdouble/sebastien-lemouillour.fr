import type { LifeCycles } from 'single-spa';
import { addErrorHandler, registerApplication, start } from 'single-spa';

import { initializeGoogleAnalytics } from '@grasdouble/slm_shared';
import { getPortfolioStyle } from '@grasdouble/slm_shared/portfolio-routes';

import './i18n';
import './reset.css';
import './portfolio/base.css';

import { showStartupError } from './bootstrap';
import { hideLoader, loaderPreview, showLoader } from './loader';
import { PARCELS } from './parcels';

if (/^\/experience\/?$/.test(window.location.pathname)) {
  window.location.replace(`/${window.location.search}#experience`);
} else if (/^\/(?:editorial|graphic)\/?$/.test(window.location.pathname)) {
  window.location.replace(`/${window.location.search}${window.location.hash}`);
}

const style = getPortfolioStyle(window.location.pathname);
if (style) document.documentElement.dataset.portfolioStyle = style;

initializeGoogleAnalytics(import.meta.env.VITE_GOOGLE_ANALYTICS_ID);

window.addEventListener('single-spa:before-app-change', showLoader);
window.addEventListener('single-spa:app-change', hideLoader);

const loadApp =
  (url: string): (() => Promise<LifeCycles>) =>
  () =>
    import(/* @vite-ignore */ url);

function buildActiveWhen(parcel: (typeof PARCELS)[number]): (location: Location) => boolean {
  if ('alwaysActive' in parcel) return () => true;
  return (location: Location) => getPortfolioStyle(location.pathname) === parcel.style;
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

start();
