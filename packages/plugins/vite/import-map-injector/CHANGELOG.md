# @grasdouble/slm_plugin_vite_import-map-injector

## 2.0.3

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

## 2.0.2

### Patch Changes

- 0ea9e45: chore: update workspace dependencies.

## 2.0.1

### Patch Changes

- e895eb0: fix: use `--max-warnings 0` param with eslint

## 2.0.0

### Major Changes

- d75fe82: feat: remove extImportMap option — external dependencies are now managed through the standard import maps (prodImportMap, devImportMap, previewImportMap). This eliminates the concept of a separate "external" import map and simplifies the plugin API.

  BREAKING CHANGE: The extImportMap parameter has been removed. If you were using extImportMap, merge those entries into your main import maps instead.

## 1.0.3

### Patch Changes

- ac334d9: chore: bump @grasdouble/lufa_config_vitest from ^1.0.1 to ^1.0.2

## 1.0.2

### Patch Changes

- bd682ee: test: add Vitest configuration and unit tests to all parcels, vite plugins, and the container. Each package uses `mergeConfig(baseConfig, defineConfig({...}))` with local numeric thresholds. `test:coverage` is the quality gate (autoUpdate disabled). `test:coverage:update` refreshes thresholds using the base config formula (floor - 1 buffer).
- bd682ee: fix: production build now correctly injects the overridable import map script.

  test: add Vitest configuration and unit tests for the import map injector plugin.

## 1.0.1

### Patch Changes

- 6e48fb2: chore: upgrade lufa_config_eslint to 0.1.8, lufa_config_prettier to 0.1.5, and lufa_config_tsconfig to 0.1.4.

## 1.0.0

### Major Changes

- 35c0ec5: chore: Move code from Lufa repository
