import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { URL } from 'node:url';
import { expect, test } from '@playwright/test';

const root = resolve(import.meta.dirname, '../../..');
const cdn = 'https://cdn.sebastien-lemouillour.fr';

// Exercise production URLs and the real built modules without relying on a live CDN.
async function serveBuild(route) {
  const pathname = new URL(route.request().url()).pathname;
  if (pathname === '/importMap.json') {
    await route.fulfill({
      path: resolve(root, 'packages/slm-container/public/importMap.json'),
      contentType: 'application/json',
    });
    return;
  }
  const match = /^\/@grasdouble\/([^@/]+)@[^/]+(?:\/(.*))?$/.exec(pathname);
  if (!match) return route.abort();
  const [, name, asset] = match;
  const packages = {
    'slm-vendors': 'packages/slm-vendors',
    'lufa_design-system': 'packages/parcels/header-bar/node_modules/@grasdouble/lufa_design-system',
    ...Object.fromEntries(
      ['header-bar', 'landing-page', 'signal'].map((name) => [`slm_parcel_${name}`, `packages/parcels/${name}`])
    ),
  };
  if (!packages[name]) return route.abort();
  const packageRoot = resolve(root, packages[name]);
  const pkg = JSON.parse(await readFile(resolve(packageRoot, 'package.json'), 'utf8'));
  const file = asset ? `dist/${asset}` : pkg.exports['.'].import;
  const path = resolve(packageRoot, file);
  if (!path.startsWith(`${packageRoot}${sep}`)) return route.abort();
  await route.fulfill({ path, contentType: path.endsWith('.css') ? 'text/css' : 'application/javascript' });
}

test.beforeEach(async ({ page }) => {
  await page.route(`${cdn}/**`, serveBuild);
});

test('starts the production application without enabling devtools', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('#lufa-container h1')).toBeVisible();
  await expect(page.locator('html')).not.toHaveCSS('--lufa-semantic-ui-spacing-default', '');
  expect(await page.evaluate(() => globalThis.localStorage.getItem('devtools'))).toBeNull();
  await expect(page.locator('#startup-error')).toBeHidden();
  expect(errors).toEqual([]);
});

test('still starts when localStorage is denied', async ({ page }) => {
  await page.addInitScript(() => {
    globalThis.Storage.prototype.setItem = () => {
      throw new globalThis.DOMException('Denied', 'SecurityError');
    };
  });
  await page.goto('/');
  await expect(page.locator('#lufa-container h1')).toBeVisible();
  await page.locator('[data-portfolio-switcher] > summary').click();
  const versions = page.getByRole('navigation', { name: 'Version du portfolio' });
  await expect(versions.getByRole('link')).toHaveText(['Studio', 'Signal']);
  await versions.getByRole('link', { name: 'Signal' }).click();
  await expect(page).toHaveURL('/signal');
  await expect(page.locator('#signal-page h1')).toBeVisible();
  await page.locator('[data-portfolio-switcher] > summary').click();
  await versions.getByRole('link', { name: 'Studio' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.locator('#lufa-home h1')).toBeVisible();
});

test('offers a working retry after a CDN outage', async ({ page }) => {
  let unavailable = true;
  await page.route(`${cdn}/importMap.json`, (route) =>
    unavailable ? route.fulfill({ status: 503, body: 'Unavailable' }) : serveBuild(route)
  );
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('chargée');
  unavailable = false;
  await page.getByRole('button', { name: 'Réessayer' }).click();
  await expect(page.locator('#lufa-container h1')).toBeVisible();
});

test('shows the error fallback when a parcel cannot be downloaded', async ({ page }) => {
  await page.route(`${cdn}/@grasdouble/slm_parcel_landing-page@*`, (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('#startup-error')).toBeVisible();
});

test('exposes only public anchor links and sitemap entries', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('#lufa-container h1')).toBeVisible();
  await expect(page.locator('#hero a[href="#experience"]')).toBeVisible();
  await expect(page.locator('#hero a[href="#contact"]')).toBeVisible();
  await expect(page.locator('a[href^="/learn"], a[href*="handbook.grasdouble.fr"]')).toHaveCount(0);
  await expect(page.locator('a[href="/ai/chat"]')).toHaveCount(0);

  const importMap = await request.get('/importMap.json');
  expect(await importMap.text()).not.toContain('professional-experience');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  expect(xml).not.toContain('/learn/sitemap.xml');
  expect(xml).not.toContain('/ai-chatbot/sitemap.xml');
  expect(xml).not.toContain('/professional-experience/sitemap.xml');
});

test('redirects legacy experience URLs to the landing-page anchor and preserves the query', async ({ page }) => {
  await page.goto('/experience/?utm_source=legacy');
  await expect(page).toHaveURL('/?utm_source=legacy#experience');
  await expect(page.getByRole('heading', { name: 'Expérience', exact: true })).toBeInViewport();
  await expect(page.locator('#startup-error')).toBeHidden();
});

test('supports direct hash navigation, contact navigation, and browser back', async ({ page }) => {
  await page.goto('/#experience');
  await expect(page.getByRole('heading', { name: 'Expérience', exact: true })).toBeInViewport();
  await page.locator('#hero').getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL('/#contact');
  await expect(page.getByRole('heading', { name: 'Contact', exact: true })).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL('/#experience');
});

test('loads only the requested experience and renders each at 320 pixels', async ({ page }) => {
  const loaded = new Set();
  page.on('request', (request) => {
    const match = /\/@grasdouble\/slm_parcel_([^@/]+)@[^/]+$/.exec(new URL(request.url()).pathname);
    if (match) loaded.add(match[1]);
  });
  await page.setViewportSize({ width: 320, height: 844 });
  for (const [path, name, heading] of [
    ['/', 'landing-page', '#lufa-home h1'],
    ['/signal', 'signal', '#signal-page h1'],
  ]) {
    loaded.clear();
    await page.goto(path);
    await expect(page.locator(heading)).toBeInViewport();
    expect([...loaded].sort()).toEqual(['header-bar', name].sort());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});

test('redirects retired portfolio URLs to Studio and retains shared section links', async ({ page }) => {
  await page.goto('/editorial');
  await expect(page).toHaveURL('/');
  await expect(page.locator('#lufa-home h1')).toBeVisible();
  await page.goto('/graphic/?utm_source=legacy#kitia');
  await expect(page).toHaveURL('/?utm_source=legacy#kitia');
  await expect(page.locator('#lufa-home #kitia h2')).toBeInViewport();
});

test('navigates between Signal views by keyboard on mobile and supports browser back', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/signal');
  const directory = page.getByRole('navigation', { name: 'Sections du portfolio' });
  await expect(directory.getByRole('link')).toHaveCount(5);
  await expect(directory.getByRole('list', { name: 'Parcours' }).getByRole('link')).toHaveText([
    /Profil/,
    /Expérience/,
  ]);
  await expect(directory.getByRole('list', { name: 'Projets' }).getByRole('link')).toHaveText([/Kitia/, /Grasdouble/]);
  await expect(directory.getByRole('list', { name: 'Échanger' }).getByRole('link', { name: 'Contact' })).toBeVisible();
  const experience = directory.getByRole('link', { name: 'Expérience', exact: true });
  await experience.focus();
  await page.keyboard.press('Tab');
  const kitia = directory.getByRole('link', { name: 'Kitia', exact: true });
  await expect(kitia).toHaveAccessibleDescription(/montrer les fichiers/);
  await expect(kitia).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await kitia.press('Enter');
  await expect(page).toHaveURL('/signal/kitia');
  await expect(page.getByRole('heading', { name: 'Kitia', exact: true })).toBeVisible();
  await expect(kitia).toHaveAttribute('aria-current', 'page');
  await experience.press('Enter');
  await expect(page).toHaveURL('/signal/experience');
  await expect(page.getByRole('heading', { name: 'Expérience', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.goBack();
  await expect(page).toHaveURL('/signal/kitia');
  await page.reload();
  await expect(kitia).toHaveAttribute('aria-current', 'page');
  await directory.getByRole('link', { name: 'Sommaire' }).press('Enter');
  await expect(page).toHaveURL('/signal');
  await expect(page.locator('.signal-hub')).toBeVisible();
});

test('opens every Signal view directly without rendering unrelated sections', async ({ page }) => {
  for (const [path, heading] of [
    ['profile', 'Profil'],
    ['experience', 'Expérience'],
    ['kitia', 'Kitia'],
    ['grasdouble', 'Grasdouble'],
    ['contact', 'Contact'],
  ]) {
    await page.goto(`/signal/${path}`);
    await expect(
      page.locator('.signal-view').getByRole('heading', { level: 1, name: heading, exact: true })
    ).toBeVisible();
    await expect(page.locator('.signal-view').getByRole('link', { name: heading, exact: true })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expect(page.locator('.signal-hub')).toHaveCount(0);
  }
});

test('highlights only the Kitia control being explained and keeps the selected step on language change', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/signal/kitia');
  const walkthrough = page.getByRole('region', { name: 'Dans le catalogue' });
  const search = walkthrough.locator('summary').filter({ hasText: 'Affiner la recherche' });
  const review = walkthrough.locator('summary').filter({ hasText: 'Lire les fichiers source' });
  const install = walkthrough.locator('summary').filter({ hasText: 'Choisir où l’installer' });

  await expect(walkthrough.locator('[data-marker="search"]')).toBeVisible();
  await review.press('Enter');
  await expect(walkthrough.getByText(/permet de lire les fichiers/)).toBeVisible();
  await expect(walkthrough.locator('[data-marker="review"]')).toBeVisible();
  await expect(walkthrough.locator('[data-marker="search"]')).toBeHidden();
  await expect(search).toBeVisible();
  await install.press('Enter');
  await expect(walkthrough.locator('[data-marker="install"]')).toBeVisible();
  await expect(walkthrough.locator('[data-marker="review"]')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.getByRole('button', { name: 'EN — English' }).click();
  const translated = page.getByRole('region', { name: 'Inside the catalog' });
  await expect(translated.getByText(/Installation is a separate decision/)).toBeVisible();
  await expect(translated.locator('[data-marker="install"]')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Discover Kitia' })).toHaveAttribute(
    'href',
    'https://kitia.grasdouble.fr/'
  );
});

test('offers distinct Grasdouble destinations at mobile width in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/signal/grasdouble');
  const destinations = page.getByRole('navigation', { name: 'Où les retrouver' });
  const catalog = destinations.getByRole('link', { name: 'Catalogue de projets' });
  const repositories = destinations.getByRole('link', { name: 'Dépôts GitHub' });
  await expect(catalog).toHaveAttribute('href', 'https://grasdouble.fr/#projets');
  await expect(catalog).toHaveAccessibleDescription(/outils, sites et expérimentations/);
  await catalog.focus();
  await page.keyboard.press('Tab');
  await expect(repositories).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.getByRole('button', { name: 'EN — English' }).click();
  const translated = page.getByRole('navigation', { name: 'Where to explore' });
  await expect(translated.getByRole('link', { name: 'Project catalog' })).toBeVisible();
  await expect(translated.getByRole('link', { name: 'GitHub repositories' })).toHaveAttribute(
    'href',
    'https://github.com/orgs/grasdouble/repositories'
  );
});

test('switches languages across the landing page and keeps the selection on anchor navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Domaines d’intervention', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'EN — English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'Areas of focus', exact: true })).toBeVisible();
  await expect(page.locator('[data-portfolio-switcher] > summary')).toHaveAccessibleName('Portfolio version — Studio');

  await page.locator('#hero a[href="#experience"]').click();
  await expect(page).toHaveURL('/#experience');
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport();

  await page.getByRole('button', { name: 'FR — Français' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.getByRole('heading', { name: 'Expérience', exact: true })).toBeVisible();
});

test('keeps preferences in the page flow and restores focus when closing the version disclosure', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/signal/kitia');
  const preferences = page.getByRole('group', { name: 'Préférences d’affichage' });
  const toggle = preferences.getByLabel('Version du portfolio — Signal');
  const options = preferences.getByRole('navigation', { name: 'Version du portfolio' });
  await toggle.press('Enter');
  const studio = options.getByRole('link', { name: 'Studio' });
  await studio.focus();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(studio).toBeHidden();
  await toggle.click();
  await page.getByRole('heading', { name: 'Kitia', exact: true }).click();
  await expect(studio).toBeHidden();
  await page.locator('#kitia').getByRole('link', { name: 'Découvrir Kitia' }).scrollIntoViewIfNeeded();
  await expect(preferences).not.toBeInViewport();
});

test('opens the earlier career timeline by keyboard on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#experience');
  const disclosure = page.getByText('Voir le début de mon parcours', { exact: true });
  const firstRole = page.getByRole('heading', { name: /Im’Info/ });
  await expect(firstRole).toBeHidden();
  await disclosure.press('Enter');
  await expect(firstRole).toBeVisible();
});

test('shows Signal career milestones in date order and opens the archive by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/signal/experience');
  await expect(page.getByRole('heading', { name: 'Qlik', exact: true })).toBeVisible();
  await expect(page.locator('#experience time').first()).toHaveAttribute('datetime', '2023-09');
  const history = page.getByRole('list', { name: 'Étapes précédentes' });
  await expect(history.getByRole('listitem')).toHaveCount(3);
  await expect(history.locator('time')).toHaveText(['mars 2021', 'oct. 2017', 'nov. 2015', 'sept. 2017']);
  const firstEmployer = page.getByText('Im’Info', { exact: true });
  await expect(firstEmployer).toBeHidden();
  await page.getByText('Voir le début de mon parcours', { exact: true }).press('Enter');
  await expect(firstEmployer).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.getByRole('button', { name: 'EN — English' }).click();
  const archive = page.getByRole('list', { name: 'Career archive' });
  await expect(archive.getByText('Im’Info', { exact: true })).toBeVisible();
  await expect(archive.locator('time').last()).toHaveText('Sep 2009');
  await page.getByText('Explore my earlier career', { exact: true }).press('Space');
  await expect(archive).toBeHidden();
});

test('shows Signal’s identity, professional focus, and personal note on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/signal/profile');
  await expect(page.getByRole('heading', { name: 'Sébastien Le Mouillour', exact: true })).toBeVisible();
  const shortcuts = page.getByRole('navigation', { name: 'Raccourcis du profil' });
  await expect(shortcuts.getByRole('link')).toHaveText(['Expérience', 'Compétences', 'Contact']);
  await shortcuts.getByRole('link', { name: 'Compétences' }).press('Enter');
  await expect(page).toHaveURL('/signal/profile#skills');
  await expect(page.getByRole('region', { name: 'Compétences techniques' })).toBeFocused();
  const areas = page.getByRole('list', { name: 'Domaines d’intervention' });
  await expect(areas.getByRole('heading', { name: 'Architecture frontend' })).toBeVisible();
  await expect(areas.getByRole('heading', { name: 'Qualité et fiabilité' })).toBeVisible();
  await expect(areas.getByRole('heading', { name: 'Accompagnement d’équipe' })).toBeVisible();
  const skills = page.getByRole('region', { name: 'Compétences techniques' });
  const frontend = skills.getByRole('list', { name: 'Frontend' });
  await expect(frontend.getByRole('listitem')).toHaveCount(8);
  await expect(frontend.getByText('TypeScript', { exact: true })).toBeVisible();
  await expect(frontend.getByText('i18n', { exact: true })).toBeVisible();
  await expect(frontend.getByText('TanStack Router', { exact: true })).toBeVisible();
  await expect(skills.getByText('8 éléments', { exact: true })).toBeVisible();
  const quality = skills.getByRole('list', { name: 'Tests et qualité' });
  await expect(quality.getByText('Playwright')).toBeVisible();
  await expect(quality.getByText('Storybook', { exact: true })).toBeVisible();
  await expect(quality.getByText('Oxlint', { exact: true })).toBeVisible();
  await expect(quality.getByText('Oxfmt', { exact: true })).toBeVisible();
  await expect(quality.getByText('Accessibilité web', { exact: true })).toHaveCount(0);
  await expect(
    skills.getByRole('list', { name: 'Outillage' }).getByText('GitHub Actions', { exact: true })
  ).toBeVisible();
  await expect(
    skills.getByRole('list', { name: 'Outillage' }).getByText('Interfaces terminal (CLI/TUI)', { exact: true })
  ).toBeVisible();
  await expect(skills.getByRole('list', { name: 'IA' }).getByRole('listitem')).toHaveText([
    'Claude',
    'GitHub Copilot',
    'Oh My Pi',
    'Création d’agents',
    'Création de skills',
  ]);
  await expect(skills.getByRole('listitem')).toHaveCount(29);
  await expect
    .poll(() =>
      skills.getByRole('listitem').evaluateAll((tiles) =>
        tiles.every((tile) => {
          const icon = tile.querySelector('img');
          return icon?.alt === '' && icon.complete && icon.naturalWidth > 0;
        })
      )
    )
    .toBe(true);
  await expect(page.getByRole('heading', { name: 'En dehors du travail' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.getByRole('button', { name: 'EN — English' }).click();
  await expect(page.getByRole('list', { name: 'Areas of focus' })).toBeVisible();
  const englishSkills = page.getByRole('region', { name: 'Technical skills' });
  await expect(englishSkills.getByRole('list', { name: 'Testing and quality' })).toBeVisible();
  await expect(englishSkills.getByText('8 items', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Outside work' })).toBeVisible();
  const englishShortcuts = page.getByRole('navigation', { name: 'Profile shortcuts' });
  await expect(englishShortcuts.getByRole('link', { name: 'Skills' })).toHaveAttribute('href', '#skills');
  await englishShortcuts.getByRole('link', { name: 'Experience' }).press('Enter');
  await expect(page).toHaveURL('/signal/experience');
  await page.goBack();
  await englishShortcuts.getByRole('link', { name: 'Contact' }).press('Enter');
  await expect(page).toHaveURL('/signal/contact');
});

test('opens Studio’s technical skills directly and keeps the catalog readable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/#skills');
  const skills = page.getByRole('region', { name: 'Compétences techniques' });
  await expect(skills.getByRole('heading', { level: 2 })).toBeInViewport();
  await expect(skills.getByRole('listitem')).toHaveCount(29);
  const typescript = skills
    .getByRole('list', { name: 'Frontend' })
    .getByRole('listitem')
    .filter({ hasText: 'TypeScript' });
  await expect(typescript).toBeVisible();
  await expect.poll(() => typescript.locator('img').evaluate((icon) => icon.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.getByRole('button', { name: 'EN — English' }).click();
  const ai = page.getByRole('region', { name: 'Technical skills' }).getByRole('list', { name: 'AI', exact: true });
  await expect(ai.getByText('Creating AI agents')).toBeVisible();
  await expect(ai.getByText('Authoring skills')).toBeVisible();
  const englishCatalog = page.getByRole('region', { name: 'Technical skills' });
  await expect(englishCatalog.getByRole('list', { name: 'Frontend' }).getByText('i18n', { exact: true })).toBeVisible();
  await expect(englishCatalog.getByText('Web accessibility', { exact: true })).toHaveCount(0);
  await expect(
    englishCatalog.getByRole('list', { name: 'Tooling' }).getByText('GitHub Actions', { exact: true })
  ).toBeVisible();
  await expect(
    englishCatalog.getByRole('list', { name: 'Tooling' }).getByText('Terminal interfaces (CLI/TUI)', { exact: true })
  ).toBeVisible();
  await page.goto('/');
  await page.getByRole('link', { name: 'Skills', exact: true }).press('Enter');
  await expect(page).toHaveURL('/#skills');
  const englishSkills = page.getByRole('region', { name: 'Technical skills' });
  await expect(englishSkills).toBeFocused();
  await expect(englishSkills.getByRole('heading', { level: 2 })).toBeInViewport();
});

test('keeps LinkedIn first and distinguishes the two GitHub profiles at mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/signal/contact');
  const message = page.getByRole('link', { name: 'Me contacter sur LinkedIn' });
  const profiles = page.getByRole('navigation', { name: 'Profils et code' });
  const personal = profiles.getByRole('link', { name: 'GitHub perso @noofreuuuh' });
  const professional = profiles.getByRole('link', { name: 'GitHub pro @smouillour' });

  await expect(message).toHaveAttribute('href', 'https://www.linkedin.com/in/sebastienlemouillour/');
  await expect(personal).toHaveAttribute('href', 'https://github.com/noofreuuuh');
  await expect(professional).toHaveAttribute('href', 'https://github.com/smouillour');
  await message.focus();
  await page.keyboard.press('Tab');
  await expect(personal).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(professional).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.getByRole('button', { name: 'EN — English' }).click();
  await expect(page.getByRole('link', { name: 'Contact me on LinkedIn' })).toBeVisible();
  const english = page.getByRole('navigation', { name: 'Profiles and code' });
  await expect(english.getByRole('link', { name: 'Professional GitHub @smouillour' })).toBeVisible();
});

test('offers a footer return link appropriate to each portfolio page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  const footer = page.getByRole('contentinfo');
  for (const path of ['/', '/signal']) {
    await page.goto(path);
    await expect(footer.getByRole('link', { name: 'Code du site' })).toHaveAttribute(
      'href',
      'https://github.com/grasdouble/sebastien-lemouillour.fr'
    );
    const top = footer.getByRole('link', { name: 'Haut de page' });
    await top.scrollIntoViewIfNeeded();
    await top.press('Enter');
    await expect(page).toHaveURL(`${path}#hero`);
    await expect(page.locator('#hero')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }

  await page.goto('/signal/contact');
  await footer.getByRole('link', { name: 'Sommaire de Signal' }).press('Enter');
  await expect(page).toHaveURL('/signal');
  await expect(page.getByRole('heading', { name: 'Sommaire' })).toBeVisible();
});
