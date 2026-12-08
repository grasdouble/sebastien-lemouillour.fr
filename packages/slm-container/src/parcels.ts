/**
 * Shared parcel configuration used by both main.ts (single-spa registration)
 * and vite.config.js (sitemap index generation).
 *
 * Keep this file free of browser-only or build-tool-only imports so both
 * runtime and build-time code can import it safely.
 */

import { getPortfolioPath, PORTFOLIO_HOME_PATH } from '@grasdouble/slm_shared/portfolio-routes';

type ParcelConfig = { name: string; alwaysActive: true } | { name: string; path: string };

export const PARCELS: ParcelConfig[] = [
  { name: 'language-switcher', alwaysActive: true },
  { name: 'home', path: PORTFOLIO_HOME_PATH },
  { name: 'contact', path: getPortfolioPath('contact') },
  { name: 'experience', path: getPortfolioPath('experience') },
  { name: 'projects', path: getPortfolioPath('projects') },
  { name: 'skills', path: getPortfolioPath('skills') },
];
