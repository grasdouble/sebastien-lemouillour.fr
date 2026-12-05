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

chore: update the workspace dependencies, including Lufa and the build and test tools. Upgrade the shared vendor bundles to i18next 27 and react-i18next 18. Consumers of those bundles should upgrade the two together.

fix: load the portfolio shell and Lufa styles together before the first paint to prevent a flash of unstyled content.

style: replace the loading dots with a compact terminal prompt and an indeterminate sweep that stays still with reduced motion.

style: crossfade from the loading screen to Studio as soon as the page is ready, without animation in reduced-motion mode.

style: place the language switch over Studio’s page background on the home and internal views instead of reserving a separate top band.

feat: present the professional profile, career timeline, and Kitia case study on a single page. Link to the Grasdouble project catalog and preserve existing experience links.

feat: make Studio the only portfolio and redirect former Signal URLs to the equivalent Studio pages.

style: make Studio the default appearance, with a more compact profile, easier-to-scan responsibilities, and a larger Kitia screenshot.

style: lead with the career timeline in Studio, highlight the current Qlik role, and keep earlier milestones easy to scan on narrow screens.

feat: explain Kitia’s review-before-install workflow in Studio and link the illustrated Grasdouble card directly to the project catalog.

style: replace the shared sticky navigation with a compact FR/EN control that highlights the current language.

feat: add a footer with links to the site's source and the top of the page.

feat: show the shared technical skills in Studio with compact horizontal tiles and a direct link from the profile.

style: give the Experience, Skills, and Contact links in the Studio profile a consistent appearance.

feat: add Oxlint, Oxfmt, and an AI group with assistants, agent creation, and skill authoring to the technical skills catalog.

feat: add i18n to the technical skills catalog.

feat: add Storybook, TanStack Router, and terminal interfaces to the technical skills catalog.

style: give the Studio home a spacious introduction, terminal-style shortcuts, and brief motion that respects reduced-motion preferences.

feat: split Studio into a minimal home and four directly addressable views, with accessible transitions and compatibility for existing links.

style: replace boxed navigation hover with a small underline and cross-fade between Studio views, respecting reduced-motion preferences.

style: render Studio’s glyph bands as a procedural field that evolves at rest and bends around the cursor without moving individual glyphs.

style: give the Studio code mark a staggered ink-like draw with a softer finish, and lift each stroke before redrawing it on hover.

style: send a wider, irregular ripple through Studio’s glyph bands when the code mark finishes drawing, with a soft trailing fade.

feat: lead Studio’s Projects grid with Kitia, followed by Wait What?, Ma Position GPS, LexiGrid, and the Grasdouble catalog. The four project cards link to their details.

docs: explain where Wait What? topics come from and how AI researches, analyzes, and reports on them.

docs: explain how Kitia lets teams share GitHub catalogs and manage installed AI resources.

style: give skill tiles more room, with larger icons above single-line labels. Shorten Terminal interfaces to CLI/TUI.

feat: add Cypress, npm, OpenCode, SPA, and React Router to the skills catalog.

style: reveal skill tiles from fully transparent in a staggered sequence that alternates faster and slower entrances, and lift each tile on hover while its icon plays a distinct animation. Respect reduced-motion preferences.

style: make fourteen skill icon animations easier to follow by giving their shapes more time to move and using distinct sequences.

feat: highlight the role of team AI point of contact in Studio’s areas of focus and Qlik experience, including training and sharing best practices.
