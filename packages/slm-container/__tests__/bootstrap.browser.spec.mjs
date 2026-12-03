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
      ['header-bar', 'landing-page'].map((name) => [`slm_parcel_${name}`, `packages/parcels/${name}`])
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
  await page.getByRole('link', { name: 'Expérience', exact: true }).click();
  await expect(page).toHaveURL('/studio/experience');
  await expect(page.getByRole('heading', { level: 1, name: 'Expérience' })).toBeVisible();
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

test('exposes only the public Studio routes and sitemap entries', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('#lufa-container h1')).toBeVisible();
  const studio = page.getByRole('navigation', { name: 'Sections du portfolio' });
  await expect(studio.getByRole('link')).toHaveCount(4);
  await expect(studio.getByRole('link', { name: 'Expérience' })).toHaveAttribute('href', '/studio/experience');
  await expect(studio.getByRole('link', { name: 'Projets' })).toHaveAttribute('href', '/studio/projects');
  await expect(page.getByRole('heading', { name: 'Expérience', exact: true })).toHaveCount(0);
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

test('keeps the Studio intro still and its shortcuts usable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/');
  const hero = page.locator('#hero');
  const studio = page.locator('#lufa-home');
  const glyphs = studio.locator('canvas.studio-glyph-field');
  await expect(glyphs).toBeVisible();
  const stillFrame = await glyphs.evaluate((canvas) => canvas.toDataURL());
  await page.mouse.move(160, 300);
  await hero.locator('svg[aria-hidden="true"]').hover();
  expect(await glyphs.evaluate((canvas) => canvas.toDataURL())).toBe(stillFrame);
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Sébastien Le Mouillour');
  const skills = hero.getByRole('link', { name: 'Compétences', exact: true });
  await skills.focus();
  await expect(skills).toBeFocused();
  expect(await studio.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await skills.press('Enter');
  await expect(page).toHaveURL('/studio/skills');
  await expect(page.getByRole('main', { name: 'Compétences techniques' })).toBeFocused();
  await expect(glyphs).toHaveCount(0);
  expect(await page.locator('#hero').evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
});

test('animates the Studio glyph field and sends ripples from the completed logo only', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1100, height: 760 });
  await page.goto('/');
  const glyphs = page.locator('canvas.studio-glyph-field');
  const logo = page.locator('#hero h1 svg[aria-hidden="true"]');
  const readWave = () =>
    glyphs.evaluate((canvas) => {
      const { width, height } = canvas;
      const bounds = canvas.getBoundingClientRect();
      const mark = document.querySelector('#hero h1 svg').getBoundingClientRect();
      const originX = ((mark.x + mark.width / 2 - bounds.x) * width) / bounds.width;
      const originY = ((mark.y + mark.height / 2 - bounds.y) * height) / bounds.height;
      const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data;
      let near = 0;
      let far = 0;
      for (let index = 0; index < pixels.length; index += 4) {
        if (pixels[index + 3] < 35 || pixels[index + 1] - pixels[index] < 18) continue;
        const pixel = index / 4;
        if (Math.hypot((pixel % width) - originX, Math.floor(pixel / width) - originY) < width * 0.17) near++;
        else far++;
      }
      return { near, far };
    });

  await expect(glyphs).toBeVisible();
  const firstFrame = await glyphs.evaluate((canvas) => canvas.toDataURL());
  await expect.poll(() => glyphs.evaluate((canvas) => canvas.toDataURL())).not.toBe(firstFrame);
  await page.mouse.move(250, 280);
  expect(await readWave()).toEqual({ near: 0, far: 0 });

  await expect.poll(async () => (await readWave()).near).toBeGreaterThan(0);
  expect(
    await logo.evaluate((element) => element.getAnimations({ subtree: true }).every((a) => a.playState === 'finished'))
  ).toBe(true);
  await expect.poll(async () => (await readWave()).far).toBeGreaterThan(0);
  await expect.poll(readWave, { timeout: 3500 }).toEqual({ near: 0, far: 0 });

  await page.mouse.move(820, 540);
  expect(await readWave()).toEqual({ near: 0, far: 0 });
  await logo.hover();
  const isRedrawing = await logo.evaluate(async (element) => {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return element.getAnimations({ subtree: true }).some((animation) => animation.playState === 'running');
  });
  expect(isRedrawing).toBe(true);
  expect(await readWave()).toEqual({ near: 0, far: 0 });
  await expect.poll(async () => (await readWave()).near).toBeGreaterThan(0);
  await expect.poll(async () => (await readWave()).far).toBeGreaterThan(0);

  await page.getByRole('link', { name: 'Projets' }).press('Enter');
  await expect(page).toHaveURL('/studio/projects');
  await expect(glyphs).toHaveCount(0);
});

test('redirects legacy experience URLs to the Studio view and preserves the query', async ({ page }) => {
  await page.goto('/experience/?utm_source=legacy');
  await expect(page).toHaveURL('/studio/experience?utm_source=legacy');
  await expect(page.getByRole('heading', { name: 'Expérience', exact: true })).toBeInViewport();
  await expect(page.locator('#startup-error')).toBeHidden();
});

test('supports legacy hashes, Studio navigation without a reload, and browser history', async ({ page }) => {
  await page.goto('/#experience');
  await expect(page).toHaveURL('/studio/experience');
  await expect(page.getByRole('heading', { name: 'Expérience', exact: true })).toBeInViewport();
  const timeOrigin = await page.evaluate(() => performance.timeOrigin);
  const navigation = page.getByRole('navigation', { name: 'Sections du portfolio' });
  await navigation.getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL('/studio/contact');
  await expect(page.getByRole('heading', { name: 'Contact', exact: true })).toBeInViewport();
  await expect(page).toHaveTitle('Contact — Sébastien Le Mouillour');
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    'content',
    'https://sebastien-lemouillour.fr/studio/contact'
  );
  await expect(navigation.getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('main', { name: 'Contact' })).toBeFocused();
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(timeOrigin);
  await page.goBack();
  await expect(page).toHaveURL('/studio/experience');
  await expect(page.getByRole('heading', { level: 1, name: 'Expérience' })).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL('/studio/contact');
  await navigation.getByRole('link', { name: 'Accueil' }).press('Enter');
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Sébastien Le Mouillour' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Contact', exact: true })).toHaveCount(0);
  await page.goto('/#skills');
  await expect(page).toHaveURL('/studio/skills');
  await expect(page.getByRole('heading', { level: 1, name: 'Compétences techniques' })).toBeVisible();
});

test('loads only the Studio and language parcels at 320 pixels', async ({ page }) => {
  const loaded = new Set();
  page.on('request', (request) => {
    const match = /\/@grasdouble\/slm_parcel_([^@/]+)@[^/]+$/.exec(new URL(request.url()).pathname);
    if (match) loaded.add(match[1]);
  });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/');
  await expect(page.locator('#lufa-home h1')).toBeInViewport();
  expect([...loaded].sort()).toEqual(['header-bar', 'landing-page']);
  const preferences = page.getByRole('group', { name: 'Langue' });
  await expect(preferences.getByRole('button')).toHaveText(['FR', 'EN']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('redirects retired portfolio URLs to Studio and retains shared section links', async ({ page }) => {
  await page.goto('/editorial');
  await expect(page).toHaveURL('/');
  await expect(page.locator('#lufa-home h1')).toBeVisible();
  await page.goto('/graphic/?utm_source=legacy#kitia');
  await expect(page).toHaveURL('/studio/projects?utm_source=legacy#kitia');
  await expect(page.locator('#lufa-home #kitia h2')).toBeInViewport();
  await page.goto('/#grasdouble');
  await expect(page).toHaveURL('/studio/projects#grasdouble');
  await expect(page.getByRole('heading', { name: 'Grasdouble', exact: true })).toBeInViewport();
  await page.goto('/#responsibilities');
  await expect(page).toHaveURL('/studio/experience#responsibilities');
  await expect(page.getByRole('heading', { name: 'Domaines d’intervention' })).toBeInViewport();
  await page.goto('/#contact');
  await expect(page).toHaveURL('/studio/contact');
  await expect(page.getByRole('heading', { level: 1, name: 'Contact' })).toBeInViewport();
});

test('redirects former Signal links to the corresponding Studio content', async ({ page }) => {
  for (const [source, destination, heading] of [
    ['/signal', '/', 'Sébastien Le Mouillour'],
    ['/signal/profile/', '/', 'Sébastien Le Mouillour'],
    ['/signal/profile#skills', '/studio/skills', 'Compétences techniques'],
    ['/signal/experience', '/studio/experience', 'Expérience'],
    ['/signal/kitia/?utm_source=legacy', '/studio/projects?utm_source=legacy#kitia', 'Kitia'],
    ['/signal/grasdouble', '/studio/projects#grasdouble', 'Grasdouble'],
    ['/signal/contact', '/studio/contact', 'Contact'],
  ]) {
    await page.goto(source);
    await expect(page).toHaveURL(destination);
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeInViewport();
  }
});

test('keeps the language when navigating between Studio views', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Expérience' })).toBeVisible();

  const english = page.getByRole('button', { name: 'EN — English' });
  await english.focus();
  await english.press('Enter');
  await expect(english).toBeFocused();
  await expect(english).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'FR — Français' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('group', { name: 'Language' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('link', { name: 'Experience' })).toBeVisible();

  await page.getByRole('link', { name: 'Experience' }).click();
  await expect(page).toHaveURL('/studio/experience');
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport();

  await page.getByRole('button', { name: 'FR — Français' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.getByRole('heading', { name: 'Expérience', exact: true })).toBeVisible();
});

test('keeps language preferences in the page flow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/studio/projects');
  const preferences = page.getByRole('group', { name: 'Langue' });
  await expect(preferences).toBeInViewport();
  await page.locator('#grasdouble').getByRole('link').first().scrollIntoViewIfNeeded();
  await expect(preferences).not.toBeInViewport();
});

test('opens the earlier career timeline by keyboard on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/studio/experience');
  const disclosure = page.getByText('Voir le début de mon parcours', { exact: true });
  const firstRole = page.getByRole('heading', { name: /Im’Info/ });
  await expect(firstRole).toBeHidden();
  await disclosure.press('Enter');
  await expect(firstRole).toBeVisible();
});

test('opens Studio’s technical skills directly and keeps the catalog readable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/studio/skills');
  const skills = page.getByRole('region', { name: 'Compétences techniques' });
  await expect(skills.getByRole('heading', { level: 1 })).toBeInViewport();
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
  await expect(page).toHaveURL('/studio/skills');
  await expect(page.getByRole('main', { name: 'Technical skills' })).toBeFocused();
  await expect(page.getByRole('heading', { level: 1, name: 'Technical skills' })).toBeInViewport();
});

test('offers a footer return link appropriate to each portfolio page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  const footer = page.getByRole('contentinfo');
  for (const path of ['/studio/experience', '/studio/projects']) {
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
});
