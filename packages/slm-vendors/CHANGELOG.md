# @grasdouble/slm-vendors

## 4.0.0

### Major Changes

- 25206c1: chore: update Lufa and the build and test tooling. Upgrade i18next to 27 and react-i18next to 18 in the shared vendor bundles; consumers should upgrade them together.

  fix: load the portfolio shell and Lufa styles before the first paint to prevent a flash of unstyled content.

  feat: make Studio the only portfolio, with a redesigned home, dedicated Experience, Skills, Projects, and Contact pages, and redirects for legacy URLs. Simplify the language switch and add footer links to the source code and the top of the page.

  feat: introduce the profile as “Principal Frontend Engineer — Engineering with AI” and highlight the current Qlik role, including AI training and sharing best practices.

  feat: feature Kitia, Wait What?, Ma Position GPS, and LexiGrid with dedicated project details, alongside a direct link to the Grasdouble catalog.

  feat: expand the technical skills catalog with AI tools and practices, frontend technologies, and development tooling. Give skills more readable tiles and individual icon animations.

  style: refresh the loading screen, page transitions, and interactive home background, with motion reduced or disabled according to user preferences.

  fix: keep contact links within the viewport and skill tiles side by side at narrow widths across system fonts.

  test: cover legacy route redirects and refresh unit coverage thresholds for the redesigned portfolio, which is also tested in Chromium.

## 3.0.0

### Major Changes

- 0a5aa02: feat: remove the AI chat from the portfolio.

  Remove the `/ai/chat` route, its menu and sitemap entries, and the chat parcel. The shared vendor bundle no longer exports the Markdown, highlighting, sanitization, or highlight theme assets used only by the chat.

## 2.0.0

### Major Changes

- e0a3238: feat: remove the Learn section from the portfolio now that Handbook is independently hosted.

  Remove the `/learn` routes without redirects, the menu entry, the sitemap entry, and the import map mappings. The vendor bundle no longer exports Mermaid or TanStack Router, which were only used by Learn.

## 1.0.5

### Patch Changes

- 0ea9e45: chore: update workspace dependencies.

## 1.0.4

### Patch Changes

- ec0af19: refactor: update highlight.js import to use full library with automatic language detection instead of manual registration.

## 1.0.3

### Patch Changes

- d765370: fix: bundle highlight.js with rehype-highlight and add importmap subpath routing to prevent module resolution errors in production.

## 1.0.2

### Patch Changes

- 5c7f700: fix: configure ESLint and TypeScript properly to lint all source files without disabling safety rules.

## 1.0.1

### Patch Changes

- 90e6f22: fix: pakage name slm-vendors

## 1.0.0

### Major Changes

- d75fe82: feat: extract vendor bundling into a dedicated @grasdouble/slm-vendors CDN package.

  All shared dependencies (react-bundle, i18next, react-i18next, i18next-browser-languagedetector, @tanstack/react-router, clsx, mermaid) are now built and published as @grasdouble/slm-vendors. Vendor bundles are output at the package root (no dist/ subfolder) so CDN URLs are clean: cdn.sebastien-lemouillour.fr/@grasdouble/slm-vendors@VERSION/react-bundle.mjs. Cache busting is handled by the npm version in the CDN URL. In dev, vendors are served locally from the installed package via a Vite middleware.
