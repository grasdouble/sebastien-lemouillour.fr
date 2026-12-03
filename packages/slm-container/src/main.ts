import type { LifeCycles } from 'single-spa';
import { addErrorHandler, registerApplication, start } from 'single-spa';

import type { StudioSection } from '@grasdouble/slm_shared/portfolio-routes';
import { initializeGoogleAnalytics } from '@grasdouble/slm_shared';
import { getStudioPath, isStudioPath } from '@grasdouble/slm_shared/portfolio-routes';

import './i18n';
import './reset.css';
import './portfolio/base.css';

import { showStartupError } from './bootstrap';
import { hideLoader, loaderPreview, showLoader } from './loader';
import { PARCELS } from './parcels';

const legacyStudioSections: Partial<Record<string, StudioSection>> = {
  '#experience': 'experience',
  '#responsibilities': 'experience',
  '#skills': 'skills',
  '#kitia': 'projects',
  '#grasdouble': 'projects',
  '#contact': 'contact',
};

function normalizeLegacyStudioLocation() {
  const { pathname, search, hash } = window.location;
  const path = pathname.replace(/\/$/, '');
  const isRetiredHome = /^\/(?:editorial|graphic|signal(?:\/profile)?)$/.test(path);
  if (path === '/signal/kitia' || path === '/signal/grasdouble') {
    const project = path.slice('/signal/'.length);
    window.history.replaceState(window.history.state, '', `${getStudioPath('projects')}${search}#${project}`);
  } else if (path === '/signal/contact') {
    window.history.replaceState(window.history.state, '', `${getStudioPath('contact')}${search}${hash}`);
  } else if (path === '/experience' || path === '/signal/experience') {
    window.history.replaceState(window.history.state, '', `${getStudioPath('experience')}${search}${hash}`);
  } else if (pathname === '/' || isRetiredHome) {
    const section = legacyStudioSections[hash];
    if (section) {
      const anchor = hash === `#${section}` ? '' : hash;
      window.history.replaceState(window.history.state, '', `${getStudioPath(section)}${search}${anchor}`);
    } else if (isRetiredHome) {
      window.history.replaceState(window.history.state, '', `/${search}${hash}`);
    }
  }
}

normalizeLegacyStudioLocation();
window.addEventListener('hashchange', normalizeLegacyStudioLocation);

if (isStudioPath(window.location.pathname)) document.documentElement.dataset.portfolioStyle = 'studio';

initializeGoogleAnalytics(import.meta.env.VITE_GOOGLE_ANALYTICS_ID);

window.addEventListener('single-spa:before-app-change', showLoader);
window.addEventListener('single-spa:app-change', hideLoader);

const loadApp =
  (url: string): (() => Promise<LifeCycles>) =>
  () =>
    import(/* @vite-ignore */ url);

function buildActiveWhen(parcel: (typeof PARCELS)[number]): (location: Location) => boolean {
  if ('alwaysActive' in parcel) return () => true;
  return (location: Location) => isStudioPath(location.pathname);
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
