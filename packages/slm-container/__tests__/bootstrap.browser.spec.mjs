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

test('paints the dark shell and the first view without waiting for CDN CSS', async ({ page }) => {
  const cdnStyles = [];
  await page.route(`${cdn}/**/style.css`, (route) => {
    cdnStyles.push(route.request().url());
    return route.abort();
  });
  await page.addInitScript(() => {
    const sample = () => {
      const body = document.body;
      if (body && !document.documentElement.hasAttribute('data-first-shell-color')) {
        document.documentElement.setAttribute('data-first-shell-color', getComputedStyle(body).backgroundColor);
      }
      if (document.querySelector('#lufa-container h1')) {
        const spacing = getComputedStyle(document.documentElement).getPropertyValue(
          '--lufa-semantic-ui-spacing-default'
        );
        document.documentElement.setAttribute('data-first-view-spacing', spacing.trim());
      } else {
        requestAnimationFrame(sample);
      }
    };
    requestAnimationFrame(sample);
  });

  await page.goto('/');
  await expect(page.locator('#lufa-container h1')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-first-view-spacing', /\S/);
  await expect(page.locator('html')).toHaveAttribute('data-first-shell-color', 'rgb(21, 25, 23)');
  expect(cdnStyles).toEqual([]);
  await expect(page.getByRole('progressbar')).toBeHidden();
});

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`hands off the loading screen to Studio with motion set to ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    const { promise: landingGate, resolve: releaseLanding } = Promise.withResolvers();
    await page.route(`${cdn}/@grasdouble/slm_parcel_landing-page@*`, async (route) => {
      await landingGate;
      await serveBuild(route);
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const loader = page.getByRole('progressbar');
    const content = page.locator('#lufa-container');
    await expect(loader).toBeVisible();
    await expect(content.getByRole('heading', { level: 1 })).toHaveCount(0);

    if (reducedMotion === 'no-preference') {
      const crossfade = page.waitForFunction(() => {
        const splash = document.getElementById('lufa-loader');
        const content = document.getElementById('lufa-container');
        const stroke = splash.querySelector('.lufa-loader-stroke');
        const splashOpacity = Number(getComputedStyle(splash).opacity);
        const contentOpacity = Number(getComputedStyle(content).opacity);
        if (splashOpacity <= 0 || splashOpacity >= 1 || contentOpacity <= 0 || contentOpacity >= 1) return false;
        return { strokeVisibility: getComputedStyle(stroke).visibility };
      });
      releaseLanding();
      const sample = await crossfade;
      expect(await sample.jsonValue()).toEqual({ strokeVisibility: 'visible' });
    } else {
      releaseLanding();
    }

    await expect(content.getByRole('heading', { level: 1 })).toBeVisible();
    if (reducedMotion === 'reduce') {
      await expect(content).toHaveCSS('animation-name', 'none');
      await expect(page.locator('#lufa-loader')).toHaveCSS('transition-duration', '0s');
    }
    await expect(content).toHaveCSS('opacity', '1');
    await expect(loader).toBeHidden();
  });
}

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
  await expect(page.getByRole('progressbar')).toBeHidden();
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
  await expect(page.locator('#lufa-home')).not.toHaveAttribute('data-studio-transition');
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
  await logo.evaluate((element) =>
    Promise.all(element.getAnimations({ subtree: true }).map((animation) => animation.finished))
  );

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
  await logo.evaluate((element) =>
    Promise.all(element.getAnimations({ subtree: true }).map((animation) => animation.finished))
  );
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
  const contact = navigation.getByRole('link', { name: 'Contact' });
  await contact.hover();
  await expect(contact).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  const textColor = await page.getByRole('heading', { name: 'Expérience', exact: true }).evaluate((heading) => {
    return getComputedStyle(heading).color;
  });
  await expect(contact).toHaveCSS('color', textColor);
  await expect
    .poll(() => contact.locator('.studio-nav-label').evaluate((label) => getComputedStyle(label, '::after').scale))
    .toMatch(/^1(?: 1)?$/);
  await contact.click();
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
  const responsibilities = page.getByRole('region', { name: 'Domaines d’intervention' });
  await expect(responsibilities.getByRole('heading', { level: 3 }).first()).toHaveText('Référent IA');
  await expect(responsibilities.getByText(/formations.*bonnes pratiques/)).toBeVisible();
  await page.getByRole('button', { name: 'EN — English' }).click();
  const areasOfFocus = page.getByRole('region', { name: 'Areas of focus' });
  await expect(areasOfFocus.getByRole('heading', { level: 3 }).first()).toHaveText('AI point of contact');
  await expect(areasOfFocus.getByText(/training.*best practices/)).toBeVisible();
  await page.getByRole('button', { name: 'FR — Français' }).click();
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
    const [, fragment] = destination.split('#');
    const content = fragment ? page.locator(`#${fragment}`) : page.getByRole('main');
    await expect(content.getByRole('heading', { name: heading, exact: true })).toBeInViewport();
  }
});

test('opens the project case studies from their cards', async ({ page }) => {
  await page.goto('/studio/projects');
  const cards = page.getByRole('region', { name: 'Projets à découvrir' });

  for (const [name, id] of [
    ['Wait What?', 'wait-what'],
    ['Ma Position GPS', 'ma-position-gps'],
    ['LexiGrid', 'lexigrid'],
    ['Kitia', 'kitia'],
  ]) {
    const card = cards.getByRole('link', { name, exact: true });
    if (id === 'kitia') {
      await card.press('Enter');
    } else {
      await card.locator('img').click();
    }

    await expect(page).toHaveURL(`/studio/projects#${id}`);
    const detail = page.getByRole('region', { name, exact: true });
    await expect(detail).toBeFocused();
    await expect(detail.getByRole('heading', { name, exact: true })).toBeInViewport();

    await page.goBack();
    await expect(page).toHaveURL('/studio/projects');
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

test('downloads the French and English application CVs only from Contact', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Expérience' })).toBeVisible();
  await expect(page.getByRole('link', { name: /CV \(PDF\)/i })).toHaveCount(0);

  await page.getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page).toHaveURL('/studio/contact');

  const downloads = [
    { language: 'fr', label: 'Télécharger le CV (PDF)' },
    { language: 'en', label: 'Download CV (PDF)' },
  ];

  for (const { language, label } of downloads) {
    if (language === 'en') await page.getByRole('button', { name: 'EN — English' }).click();

    const path = `/cv/${language}.pdf`;
    const link = page.getByRole('link', { name: label, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', path);
    await link.focus();
    const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
    expect(download.suggestedFilename()).toBe(`sebastien-le-mouillour-cv-${language}.pdf`);
    const response = await page.request.get(path);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('application/pdf');
    expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
  }
});

test('places the language switch over the home background without covering the title', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto('/');

  const preferences = page.getByRole('group', { name: 'Langue' });
  const title = page.getByRole('heading', { level: 1, name: 'Sébastien Le Mouillour' });
  const glyphs = page.locator('canvas.studio-glyph-field');
  await expect(title).toBeVisible();
  await expect(preferences).toBeInViewport();
  const background = await glyphs.boundingBox();
  const switcher = await preferences.boundingBox();
  const heading = await title.boundingBox();
  expect(background.y).toBe(0);
  expect(switcher.y + switcher.height).toBeLessThan(heading.y);

  const english = preferences.getByRole('button', { name: 'EN — English' });
  await english.click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

for (const width of [320, 1024]) {
  test(`places the language switch over internal Studio pages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.goto('/studio/projects');
    const preferences = page.getByRole('group', { name: 'Langue' });
    const navigation = page.getByRole('navigation', { name: 'Sections du portfolio' });
    await expect(preferences).toBeInViewport();
    await expect(navigation).toBeInViewport();

    const studio = await page.locator('#lufa-home').boundingBox();
    const switcher = await preferences.boundingBox();
    const links = await navigation.boundingBox();
    expect(studio.y).toBe(0);
    if (width === 320) {
      expect(switcher.y + switcher.height).toBeLessThan(links.y);
      await page.locator('#grasdouble').getByRole('link').first().scrollIntoViewIfNeeded();
      await expect(preferences).not.toBeInViewport();
    } else {
      expect(links.x + links.width).toBeLessThan(switcher.x);
      expect(links.y).toBeLessThan(switcher.y + switcher.height);
    }
  });
}

test('keeps bilingual Studio section headings aligned at mobile and desktop widths', async ({ page }) => {
  const routes = [
    { path: '/studio/experience', titles: { fr: 'Expérience', en: 'Experience' } },
    { path: '/studio/skills', titles: { fr: 'Compétences techniques', en: 'Technical skills' } },
    { path: '/studio/projects', titles: { fr: 'Projets', en: 'Projects' } },
    { path: '/studio/contact', titles: { fr: 'Contact', en: 'Contact' } },
  ];

  for (const width of [320, 1024]) {
    await page.setViewportSize({ width, height: 760 });
    for (const targetLanguage of ['fr', 'en']) {
      await page.goto(routes[0].path);
      const languageButton = page.getByRole('button', {
        name: targetLanguage === 'fr' ? 'FR — Français' : 'EN — English',
      });
      await expect(languageButton).toBeVisible();
      if ((await languageButton.getAttribute('aria-pressed')) !== 'true') await languageButton.click();
      await expect(languageButton).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByRole('heading', { level: 1, name: routes[0].titles[targetLanguage] })).toBeVisible();

      let baseline;
      for (const route of routes) {
        if (route !== routes[0]) await page.goto(route.path);
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
        const heading = page.getByRole('main').getByRole('heading', {
          level: 1,
          name: route.titles[targetLanguage],
          exact: true,
        });
        await expect(heading).toBeVisible();

        const geometry = await page.evaluate(() => {
          const main = document.querySelector('main');
          const heading = main.querySelector('h1');
          const navigation = document.querySelector('nav');
          const firstContent = main.querySelector('section');
          const mainBox = main.getBoundingClientRect();
          const headingBox = heading.getBoundingClientRect();
          const navigationBox = navigation.getBoundingClientRect();
          const style = getComputedStyle(heading);
          const contentStyle = getComputedStyle(firstContent);
          return {
            headingX: headingBox.x - mainBox.x,
            headingY: headingBox.y - navigationBox.bottom,
            font: [style.fontFamily, style.fontSize, style.fontWeight, style.lineHeight, style.textAlign],
            contentHasTopRule:
              contentStyle.borderBlockStartStyle !== 'none' &&
              contentStyle.borderBlockStartStyle !== 'hidden' &&
              contentStyle.borderBlockStartWidth !== '0px',
            hasHorizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
          };
        });
        expect(geometry.hasHorizontalOverflow, `${route.path} at ${width}px (${targetLanguage})`).toBe(false);
        expect(geometry.contentHasTopRule).toBe(false);
        if (baseline) {
          expect(geometry.headingX).toBeCloseTo(baseline.headingX, 0);
          expect(geometry.headingY).toBeCloseTo(baseline.headingY, 0);
          expect(geometry.font).toEqual(baseline.font);
        } else {
          baseline = geometry;
        }
      }
    }
  }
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

test('reveals the skills tiles in sequence when motion is enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/studio/skills');
  const tiles = page.getByRole('list', { name: 'Frontend' }).getByRole('listitem');
  await expect(tiles.first()).not.toHaveCSS('animation-name', 'none');

  const [early, next] = await tiles.evaluateAll((items) =>
    items.slice(0, 2).map((tile) => {
      const [entrance] = tile.getAnimations();
      const originalTime = entrance.currentTime;
      const opacity = [0, 160, 420].map((time) => {
        entrance.currentTime = time;
        return Number(getComputedStyle(tile).opacity);
      });
      entrance.currentTime = originalTime;
      return opacity;
    })
  );
  expect([early[0], next[0], next[1]]).toEqual([0, 0, 0]);
  expect(early[2]).toBeGreaterThan(0.65);
  expect(early[2] - next[2]).toBeGreaterThan(0.5);

  const [first, second, ...rest] = await tiles.evaluateAll((items) =>
    items.map((item) => {
      const { animationDelay, animationDuration } = getComputedStyle(item);
      const seconds = (value) => Number.parseFloat(value) / (value.endsWith('ms') ? 1000 : 1);
      return { delay: seconds(animationDelay), duration: seconds(animationDuration) };
    })
  );
  expect(first.duration).toBeGreaterThanOrEqual(0.5);
  expect(second.duration - first.duration).toBeGreaterThanOrEqual(0.18);
  expect(second.duration - rest[0].duration).toBeGreaterThanOrEqual(0.18);
  expect(second.delay - first.delay).toBeGreaterThanOrEqual(0.04);
  expect(rest.at(-1).delay).toBeGreaterThan(second.delay);
  const allTiles = page.getByRole('region', { name: 'Compétences techniques' }).getByRole('listitem');
  const durations = await allTiles.evaluateAll((items) =>
    items.map((item) => getComputedStyle(item).animationDuration)
  );
  expect(new Set(durations).size).toBe(durations.length);
  await expect(tiles.last()).toHaveCSS('opacity', '1');
});

test('lifts the skill tile and replays its icon motion on hover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/studio/skills');
  const tile = page.getByRole('list', { name: 'Frontend' }).getByRole('listitem').first();
  const face = tile.locator('.portfolio-skill-tile');
  const icon = tile.locator('.portfolio-skill-icon');
  const activeMotions = () => icon.evaluate((element) => element.getAnimations({ subtree: true }).length);
  await expect(tile).toHaveCSS('opacity', '1');
  const { x, y, width, height } = await tile.boundingBox();
  const hoverNearBottom = () => page.mouse.move(x + width / 2, y + height - 2);

  const heading = page.getByRole('heading', { level: 1 });
  for (let replay = 0; replay < 2; replay += 1) {
    await hoverNearBottom();
    await expect.poll(activeMotions).toBeGreaterThan(0);
    await expect.poll(activeMotions).toBe(0);
    await expect(face).not.toHaveCSS('transform', 'none');
    await heading.hover();
    await expect(face).toHaveCSS('transform', 'none');
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await hoverNearBottom();
  expect(await activeMotions()).toBe(0);
  await expect(face).toHaveCSS('transform', 'none');
});

test('plays a distinct motion for every skill icon', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/studio/skills');
  const tiles = page.getByRole('region', { name: 'Compétences techniques' }).getByRole('listitem');
  await expect(tiles).toHaveCount(34);
  await expect(tiles.last()).toHaveCSS('opacity', '1');

  const revised = new Set([
    'microfrontends',
    'Node.js',
    'npm',
    'pnpm',
    'Docker',
    'Vitest',
    'Storybook',
    'Oxlint',
    'Oxfmt',
    'CLI/TUI',
    'OpenCode',
    'Oh My Pi',
    'agentAuthoring',
    'skillAuthoring',
  ]);
  const signatures = new Set();
  for (const tile of await tiles.all()) {
    await tile.hover();
    const icon = tile.locator('.portfolio-skill-icon');
    const skill = await icon.getAttribute('data-skill-icon');
    const { targets, duration, signature } = await icon.evaluate((element) => {
      const effects = element.getAnimations({ subtree: true }).map(({ effect }) => effect);
      return {
        targets: new Set(effects.map(({ target }) => target)).size,
        duration: Math.max(...effects.map((effect) => effect.getComputedTiming().endTime)),
        signature: JSON.stringify(effects.map((effect) => effect.getKeyframes())),
      };
    });
    const wasRevised = revised.delete(skill);
    expect(duration, skill).toBeGreaterThanOrEqual(wasRevised ? 1100 : 750);
    if (wasRevised) expect(targets, skill).toBeGreaterThanOrEqual(2);
    signatures.add(signature);
  }
  expect([...revised]).toEqual([]);
  expect(signatures.size).toBe(await tiles.count());
});

test('opens Studio’s technical skills directly and keeps the catalog readable on mobile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/studio/skills');
  const skills = page.getByRole('region', { name: 'Compétences techniques' });
  await expect(page.getByRole('heading', { level: 1, name: 'Compétences techniques' })).toBeInViewport();
  await expect(skills.getByRole('listitem').first()).toHaveCSS('animation-name', 'none');
  await expect(skills.getByRole('listitem').first()).toHaveCSS('opacity', '1');
  for (const [group, label] of [
    ['Tests et qualité', 'Cypress'],
    ['Outillage', 'npm'],
    ['IA', 'OpenCode'],
    ['Architecture', 'SPA'],
    ['Frontend', 'React Router'],
  ]) {
    await expect(
      skills.getByRole('list', { name: group, exact: true }).getByText(label, { exact: true })
    ).toBeVisible();
  }
  await expect(skills.getByRole('listitem')).toHaveCount(34);
  const frontend = skills.getByRole('list', { name: 'Frontend' });
  const typescript = frontend.getByRole('listitem').filter({ hasText: 'TypeScript' });
  const icon = typescript.locator('svg');
  await expect(icon).toBeVisible();
  const iconBox = await icon.boundingBox();
  const labelBox = await typescript.getByText('TypeScript', { exact: true }).boundingBox();
  expect(iconBox.width).toBeGreaterThanOrEqual(32);
  expect(labelBox.y).toBeGreaterThan(iconBox.y + iconBox.height);

  const reactBox = await frontend
    .getByRole('listitem')
    .filter({ has: page.getByText('React', { exact: true }) })
    .boundingBox();
  const typescriptBox = await typescript.boundingBox();
  expect(typescriptBox.y).toBe(reactBox.y);
  expect(typescriptBox.x - (reactBox.x + reactBox.width)).toBeGreaterThanOrEqual(12);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  const wrappedLabels = (catalog) =>
    catalog.locator('.portfolio-skill-tile > span:not([aria-hidden])').evaluateAll((labels) =>
      labels
        .filter((label) => {
          const range = label.ownerDocument.createRange();
          range.selectNodeContents(label);
          const text = range.getBoundingClientRect();
          const tile = label.parentElement.getBoundingClientRect();
          return range.getClientRects().length !== 1 || text.left < tile.left || text.right > tile.right;
        })
        .map((label) => label.textContent)
    );
  expect(await wrappedLabels(skills)).toEqual([]);
  await expect(skills.getByRole('list', { name: 'Outillage' }).getByText('CLI/TUI', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'EN — English' }).click();
  const ai = page.getByRole('region', { name: 'Technical skills' }).getByRole('list', { name: 'AI', exact: true });
  await expect(ai.getByText('Creating AI agents')).toBeVisible();
  await expect(ai.getByText('Authoring skills')).toBeVisible();
  const englishCatalog = page.getByRole('region', { name: 'Technical skills' });
  expect(await wrappedLabels(englishCatalog)).toEqual([]);
  await expect(englishCatalog.getByRole('list', { name: 'Frontend' }).getByText('i18n', { exact: true })).toBeVisible();
  await expect(englishCatalog.getByText('Web accessibility', { exact: true })).toHaveCount(0);
  await expect(
    englishCatalog.getByRole('list', { name: 'Tooling' }).getByText('GitHub Actions', { exact: true })
  ).toBeVisible();
  await expect(
    englishCatalog.getByRole('list', { name: 'Tooling' }).getByText('CLI/TUI', { exact: true })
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
