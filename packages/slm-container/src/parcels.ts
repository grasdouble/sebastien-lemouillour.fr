/**
 * Shared parcel configuration used by both main.ts (single-spa registration)
 * and vite.config.js (sitemap index generation).
 *
 * Keep this file free of browser-only or build-tool-only imports so both
 * runtime and build-time code can import it safely.
 */

import type { PortfolioStyle } from '@grasdouble/slm_shared/portfolio-routes';
import { PORTFOLIO_PATHS } from '@grasdouble/slm_shared/portfolio-routes';

export type ParcelConfig = { name: string; alwaysActive: true } | { name: string; path: string; style: PortfolioStyle };

export const PARCELS: ParcelConfig[] = [
  { name: 'header-bar', alwaysActive: true },
  { name: 'landing-page', path: PORTFOLIO_PATHS.studio, style: 'studio' },
  { name: 'signal', path: PORTFOLIO_PATHS.signal, style: 'signal' },
];
