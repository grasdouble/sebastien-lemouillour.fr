# @grasdouble/slm_shared

## 3.0.0

### Major Changes

- ccc1898: feat!: remove Google Analytics helpers and the `trackPageView` option of `usePageSeo`; add the audience measurement link to the portfolio footer.

## 2.0.1

### Patch Changes

- b69b9b5: fix: open the site in the visitor's language and show which language is selected. A browser set to regional English, such as American English, now gets the English site instead of the French one. English is also the default when the browser lists neither French nor English, in the text shown before the site has loaded, and in link previews. A French browser still gets French, and a saved choice still wins. The dates on Experience and the CV on Contact follow the language of the page from the first load. The selected language button keeps its tint on hover, press and focus, stands out in forced colors, and the other button stays readable while pressed. Each page now gives search engines its own address as the canonical URL, instead of the address of the home page.

## 2.0.0

### Major Changes

- f98fe98: feat: publish French and English application CVs with a print-friendly Portfolio layout and offer the localized PDF download on the Contact page.

  feat: isolate each Portfolio page in its own parcel.

  feat!: publish the portfolio sections at `/experience`, `/skills`, `/projects`, and `/contact` without redirects from retired URLs.

## 1.1.6

### Patch Changes

- 25206c1: chore: update Lufa and the build and test tooling. Upgrade i18next to 27 and react-i18next to 18 in the shared vendor bundles; consumers should upgrade them together.

  fix: load the portfolio shell and Lufa styles before the first paint to prevent a flash of unstyled content.

  feat: make Studio the only portfolio, with a redesigned home, dedicated Experience, Skills, Projects, and Contact pages, and redirects for legacy URLs. Simplify the language switch and add footer links to the source code and the top of the page.

  feat: introduce the profile as “Principal Frontend Engineer — Engineering with AI” and highlight the current Qlik role, including AI training and sharing best practices.

  feat: feature Kitia, Wait What?, Ma Position GPS, and LexiGrid with dedicated project details, alongside a direct link to the Grasdouble catalog.

  feat: expand the technical skills catalog with AI tools and practices, frontend technologies, and development tooling. Give skills more readable tiles and individual icon animations.

  style: refresh the loading screen, page transitions, and interactive home background, with motion reduced or disabled according to user preferences.

  fix: keep contact links within the viewport and skill tiles side by side at narrow widths across system fonts.

  test: cover legacy route redirects and refresh unit coverage thresholds for the redesigned portfolio, which is also tested in Chromium.

## 1.1.5

### Patch Changes

- 26dacb5: Dependency updates
- 0ea9e45: chore: update workspace dependencies.

## 1.1.4

### Patch Changes

- ed7ad59: test: prevent analytics unit tests from loading external scripts.

## 1.1.3

### Patch Changes

- 49b213a: chore: colocalize test files in `__tests__` at the same level as source.

  Test files are now organized according to the convention: tests are placed in a `__tests__` folder at the same directory level as the file being tested, not in a central location. This improves discoverability and follows standard JavaScript/TypeScript practices.

## 1.1.2

### Patch Changes

- e895eb0: fix: use `--max-warnings 0` param with eslint

## 1.1.1

### Patch Changes

- d75fe82: chore: update dependencies

## 1.1.0

### Minor Changes

- f19544d: feat: move LangSwitcher component to shared package for reuse across parcels.
  fix: update i18next plural keys to CLDR v4 format (key_one/key_other) in learn parcel.
  refactor: header-bar LangSwitcher is now a re-export from @grasdouble/slm_shared.
  feat: add LangSwitcher to LearnDetail modal header.
  fix: header-bar now listens to lufa:lang-change event so its language syncs when another parcel changes it.

## 1.0.1

### Patch Changes

- ac334d9: chore: bump @grasdouble/lufa_config_vitest from ^1.0.1 to ^1.0.2

## 1.0.0

### Major Changes

- bd682ee: fix: use traditional function with `arguments` for GA4 gtag polyfill.

  GA4's `gtag.js` checks `Object.prototype.toString.call(entry) === "[object Arguments]"` to identify queued gtag commands in the dataLayer. The previous polyfill used an arrow function with rest params (`...args`), which pushed a real `Array` — silently ignored by GA4, causing no events (page views, custom events) to ever reach Google Analytics.

### Patch Changes

- bd682ee: test: add Vitest configuration and unit tests to all parcels, vite plugins, and the container. Each package uses `mergeConfig(baseConfig, defineConfig({...}))` with local numeric thresholds. `test:coverage` is the quality gate (autoUpdate disabled). `test:coverage:update` refreshes thresholds using the base config formula (floor - 1 buffer).

## 0.3.0

### Minor Changes

- 76a00fa: feat: expose `trackGoogleAnalyticsEvent` to allow parcels to send custom GA4 events.
  docs: add README documenting the Google Analytics integration, `usePageSeo` options, and available API.

## 0.2.0

### Minor Changes

- ea4f02c: feat: add optional Google Analytics initialization and shared pageview tracking.

## 0.1.0

### Minor Changes

- 6e48fb2: feat: introduce shared package with `usePageSeo` hook for dynamic SEO (document.title, meta description, and Open Graph tags) consumed across all parcels.
