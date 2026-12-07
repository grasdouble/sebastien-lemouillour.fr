import type { SingleSpaCustomEventDetail } from 'single-spa';
import { triggerAppChange } from 'single-spa';

import { isPortfolioPath, PORTFOLIO_HOME_PATH } from '@grasdouble/slm_shared/portfolio-routes';

function portfolioDirection(from: string, to: string) {
  return from === PORTFOLIO_HOME_PATH ? 'down' : to === PORTFOLIO_HOME_PATH ? 'up' : 'across';
}

export function installPortfolioNavigation() {
  const scene = document.getElementById('lufa-container');
  if (!scene) return;

  let transition: ViewTransition | undefined;

  scene.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element)
    )
      return;

    const link = event.target.closest<HTMLAnchorElement>('.portfolio-navigation a[href]');
    if (link?.origin !== window.location.origin || !isPortfolioPath(link.pathname)) return;
    event.preventDefault();
    const from = window.location.href;
    if (from === link.href) return;

    transition?.skipTransition();
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.history.pushState(null, '', link.href);
      return;
    }

    scene.dataset.portfolioTransition = portfolioDirection(window.location.pathname, link.pathname);
    const next = document.startViewTransition(async () => {
      if (transition !== next || window.location.href !== from) return;
      window.history.pushState(null, '', link.href);
      // Hold the snapshot until single-spa has mounted the destination parcel.
      await triggerAppChange();
    });
    transition = next;

    const cleanup = () => {
      if (transition !== next) return;
      transition = undefined;
      delete scene.dataset.portfolioTransition;
    };
    void next.finished.then(cleanup, cleanup);
  });

  window.addEventListener('single-spa:routing-event', (event) => {
    const { oldUrl, newUrl, navigationIsCanceled } = (event as CustomEvent<SingleSpaCustomEventDetail>).detail;
    if (navigationIsCanceled || window.location.href !== newUrl) return;

    const to = new URL(newUrl);
    if (!isPortfolioPath(to.pathname)) return;

    if (to.hash) {
      document.getElementById(to.hash.slice(1))?.scrollIntoView();
      return;
    }

    const from = new URL(oldUrl);
    if (from.pathname === to.pathname || !isPortfolioPath(from.pathname)) return;

    const main = scene.querySelector<HTMLElement>('.portfolio-main');
    if (!main) return;
    if (!transition) main.dataset.portfolioMotion = portfolioDirection(from.pathname, to.pathname);
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  });
}
