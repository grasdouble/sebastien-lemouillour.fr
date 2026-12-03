/**
 * Shared parcel configuration used by both main.ts (single-spa registration)
 * and vite.config.js (sitemap index generation).
 *
 * Keep this file free of browser-only or build-tool-only imports so both
 * runtime and build-time code can import it safely.
 */

import { STUDIO_HOME_PATH } from '@grasdouble/slm_shared/portfolio-routes';

type ParcelConfig = { name: string; alwaysActive: true } | { name: string; path: string };

export const PARCELS: ParcelConfig[] = [
  { name: 'header-bar', alwaysActive: true },
  { name: 'landing-page', path: STUDIO_HOME_PATH },
];
