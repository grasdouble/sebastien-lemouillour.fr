---
'@grasdouble/slm-container': minor
'@grasdouble/slm-vendors': major
'@grasdouble/slm_parcel_header-bar': minor
'@grasdouble/slm_parcel_landing-page': minor
'@grasdouble/slm_plugin_vite_import-map-injector': patch
'@grasdouble/slm_plugin_vite_react-preamble': patch
'@grasdouble/slm_plugin_vite_sitemap-generator': patch
'@grasdouble/slm_shared': patch
---

chore: update Lufa and the build and test tooling. Upgrade i18next to 27 and react-i18next to 18 in the shared vendor bundles; consumers should upgrade them together.

fix: load the portfolio shell and Lufa styles before the first paint to prevent a flash of unstyled content.

feat: make Studio the only portfolio, with a redesigned home, dedicated Experience, Skills, Projects, and Contact pages, and redirects for legacy URLs. Simplify the language switch and add footer links to the source code and the top of the page.

feat: introduce the profile as “Principal Frontend Engineer — Engineering with AI” and highlight the current Qlik role, including AI training and sharing best practices.

feat: feature Kitia, Wait What?, Ma Position GPS, and LexiGrid with dedicated project details, alongside a direct link to the Grasdouble catalog.

feat: expand the technical skills catalog with AI tools and practices, frontend technologies, and development tooling. Give skills more readable tiles and individual icon animations.

style: refresh the loading screen, page transitions, and interactive home background, with motion reduced or disabled according to user preferences.

fix: keep contact links within the viewport and skill tiles side by side at narrow widths across system fonts.

test: cover legacy route redirects and refresh unit coverage thresholds for the redesigned portfolio, which is also tested in Chromium.
