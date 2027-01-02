import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { URL } from 'node:url';
import { expect, test } from '@playwright/test';

const root = resolve(import.meta.dirname, '../../..');
const cdn = 'https://cdn.sebastien-lemouillour.fr';
const measurement = 'https://patoune.grasdouble.fr';

const localParcelNames = new Map([
  ['4100', 'language-switcher'],
  ['4102', 'contact'],
  ['4103', 'projects'],
  ['4104', 'skills'],
  ['4105', 'experience'],
  ['4106', 'home'],
]);

function getParcelName(request) {
  const url = new URL(request.url());
  const cdnParcel = /\/@grasdouble\/slm_parcel_([^@/]+)@[^/]+$/.exec(url.pathname);
  return cdnParcel?.[1] ?? localParcelNames.get(url.port);
}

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
    'lufa_design-system': 'packages/parcels/language-switcher/node_modules/@grasdouble/lufa_design-system',
    ...Object.fromEntries(
      ['contact', 'experience', 'home', 'language-switcher', 'projects', 'skills'].map((name) => [
        `slm_parcel_${name}`,
        `packages/parcels/${name}`,
      ])
    ),
  };
  if (!packages[name]) return route.abort();
  const packageRoot = resolve(root, packages[name]);
  const pkg = JSON.parse(await readFile(resolve(packageRoot, 'package.json'), 'utf8'));
  // The CDN serves the single-file `cdn` build when a package has one.
  const entry = pkg.exports['.'];
  const file = asset ? `dist/${asset}` : (entry.cdn ?? entry.import);
  const path = resolve(packageRoot, file);
  if (!path.startsWith(`${packageRoot}${sep}`)) return route.abort();
  await route.fulfill({ path, contentType: path.endsWith('.css') ? 'text/css' : 'application/javascript' });
}

async function setVisitorLanguages(page, languages, saved) {
  await page.addInitScript(
    ({ languages, saved }) => {
      Object.defineProperty(globalThis.Navigator.prototype, 'languages', { get: () => languages });
      if (saved) globalThis.localStorage.setItem('i18nextLng', saved);
    },
    { languages, saved }
  );
}

async function readSeoTexts(language) {
  const path = resolve(root, `packages/shared/src/portfolio/locales/${language}.json`);
  return JSON.parse(await readFile(path, 'utf8')).seo;
}

test.beforeEach(async ({ page }) => {
  await page.route(`${cdn}/**`, serveBuild);
  // The real script would measure these test visits; its own project tests it.
  await page.route(`${measurement}/**`, (route) => route.fulfill({ body: '', contentType: 'application/javascript' }));
});

test('measures the audience of every page and offers the privacy window', async ({ page }) => {
  for (const path of ['/', '/experience', '/skills', '/projects', '/contact']) {
    await page.goto(path);
    await expect(page.locator('#lufa-container [data-patoune-privacy]'), path).toBeVisible();
    await expect(page.locator(`script[src="${measurement}/patoune.js"]`)).toHaveAttribute(
      'data-site',
      'sebastien-lemouillour-fr'
    );
  }
});

test('starts the production application without enabling devtools', async ({ page }) => {
  const startupRequests = [];
  page.on('request', (request) => {
    // The measurement is a classic deferred script: only modules have to wait for the import map.
    if (new URL(request.url()).origin === measurement) return;
    if (request.url() === `${cdn}/importMap.json` || request.resourceType() === 'script') {
      startupRequests.push(request.url());
    }
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('#lufa-container h1')).toBeVisible();
  expect(startupRequests[0]).toBe(`${cdn}/importMap.json`);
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
  test(`hands off the loading screen to Portfolio with motion set to ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    const { promise: homeGate, resolve: releaseHome } = Promise.withResolvers();
    await page.route(`${cdn}/@grasdouble/slm_parcel_home@*`, async (route) => {
      await homeGate;
      await serveBuild(route);
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const loader = page.getByRole('progressbar');
    const content = page.locator('#lufa-container');
    await expect(loader).toBeVisible();
    await expect(content.getByRole('heading', { level: 1 })).toHaveCount(0);

    if (reducedMotion === 'no-preference') {
      const crossfade = await page.evaluateHandle(() => {
        const splash = document.getElementById('lufa-loader');
        const content = document.getElementById('lufa-container');
        const stroke = splash.querySelector('.lufa-loader-stroke');
        const midpoint = new Promise((resolve) => {
          // The observer runs in the task that hides the splash, so no frame can elapse before the fades are paused.
          const observer = new MutationObserver(() => {
            if (splash.classList.contains('visible')) return;
            observer.disconnect();
            const fades = [...splash.getAnimations(), ...content.getAnimations()].filter(
              ({ playState }) => playState === 'running'
            );
            const time = Math.min(...fades.map(({ effect }) => effect.getComputedTiming().endTime)) / 2;
            for (const fade of fades) {
              fade.pause();
              fade.currentTime = time;
            }
            resolve({
              splashOpacity: Number(getComputedStyle(splash).opacity),
              contentOpacity: Number(getComputedStyle(content).opacity),
              strokeVisibility: getComputedStyle(stroke).visibility,
            });
            for (const fade of fades) fade.play();
          });
          observer.observe(splash, { attributeFilter: ['class'] });
        });
        return { midpoint };
      });
      releaseHome();
      const { splashOpacity, contentOpacity, strokeVisibility } = await crossfade.evaluate(({ midpoint }) => midpoint);
      for (const opacity of [splashOpacity, contentOpacity]) {
        expect(opacity).toBeGreaterThan(0);
        expect(opacity).toBeLessThan(1);
      }
      expect(strokeVisibility).toBe('visible');
    } else {
      releaseHome();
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
  await expect(page).toHaveURL('/experience');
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

for (const { visitor, languages, saved, storageDenied, expected } of [
  { visitor: 'a French browser', languages: ['fr-FR'], expected: 'fr' },
  { visitor: 'an American English browser', languages: ['en-US'], expected: 'en' },
  { visitor: 'a German browser that also accepts French', languages: ['de-DE', 'fr-FR'], expected: 'fr' },
  { visitor: 'a browser without a supported language', languages: ['de-DE', 'es-ES'], expected: 'en' },
  { visitor: 'an English browser with French saved', languages: ['en-US'], saved: 'fr', expected: 'fr' },
  { visitor: 'a French browser with English saved', languages: ['fr-FR'], saved: 'en', expected: 'en' },
  { visitor: 'a French browser that denies storage', languages: ['fr-FR'], storageDenied: true, expected: 'fr' },
  { visitor: 'a German browser that denies storage', languages: ['de-DE'], storageDenied: true, expected: 'en' },
]) {
  test(`writes the startup error in ${expected === 'en' ? 'English' : 'French'} for ${visitor}`, async ({ page }) => {
    await setVisitorLanguages(page, languages, saved);
    if (storageDenied) {
      await page.addInitScript(() => {
        Object.defineProperty(globalThis, 'localStorage', {
          get: () => {
            throw new globalThis.DOMException('Denied', 'SecurityError');
          },
        });
      });
    }
    await page.route(`${cdn}/**`, (route) => route.abort());
    await page.goto('/');

    await expect(page.getByRole('alert')).toHaveText(
      expected === 'en'
        ? 'The page could not be loaded. Please try again.'
        : 'La page n’a pas pu être chargée. Réessaie dans quelques instants.'
    );
    await expect(page.getByRole('button')).toHaveText(expected === 'en' ? 'Try again' : 'Réessayer');
    await expect(page.locator('#startup-error')).toHaveAttribute('lang', expected);
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('declares and writes the served page in English', async ({ page }) => {
    const { title, description } = await readSeoTexts('en');
    for (const path of ['/', '/experience']) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page).toHaveTitle(title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description);
      await expect(page.getByRole('progressbar', { name: 'Loading', exact: true })).toHaveAttribute('lang', 'en');
      await expect(page.locator('#startup-error button')).toHaveText('Try again');
      await expect(page.locator('[lang]:not([lang="en"])')).toHaveCount(0);
    }
  });
});

for (const { language, languages } of [
  { language: 'fr', languages: ['fr-FR'] },
  { language: 'en', languages: ['en-US'] },
]) {
  test(`describes the loaded home page in the language of a visitor from ${languages[0]}`, async ({ page }) => {
    const { title, description } = await readSeoTexts(language);
    await setVisitorLanguages(page, languages);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description);
  });
}

test('keeps the loader announced in the language of its own text', async ({ page }) => {
  const { promise: homeGate, resolve: releaseHome } = Promise.withResolvers();
  await page.route(`${cdn}/@grasdouble/slm_parcel_home@*`, async (route) => {
    await homeGate;
    await serveBuild(route);
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.getByRole('progressbar', { name: 'Loading', exact: true })).toHaveAttribute('lang', 'en');
  releaseHome();
  await expect(page.locator('#lufa-container h1')).toBeVisible();
});

test('shows the error fallback when a parcel cannot be downloaded', async ({ page }) => {
  await page.route(`${cdn}/@grasdouble/slm_parcel_home@*`, (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('#startup-error')).toBeVisible();
});

test('exposes only the public Portfolio routes and sitemap entries', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('#lufa-container h1')).toBeVisible();
  const portfolio = page.getByRole('navigation', { name: 'Sections du portfolio' });
  await expect(portfolio.getByRole('link')).toHaveCount(4);
  await expect(portfolio.getByRole('link', { name: 'Expérience' })).toHaveAttribute('href', '/experience');
  await expect(portfolio.getByRole('link', { name: 'Projets' })).toHaveAttribute('href', '/projects');
  await expect(page.getByRole('heading', { name: 'Expérience', exact: true })).toHaveCount(0);
  await expect(page.locator('a[href^="/learn"], a[href*="handbook.grasdouble.fr"]')).toHaveCount(0);
  await expect(page.locator('a[href="/ai/chat"]')).toHaveCount(0);

  const importMap = await request.get('/importMap.json');
  expect(await importMap.text()).not.toContain('professional-experience');

  const previewOverrides = await request.get('/importMap.overrides.preview.json');
  expect((await previewOverrides.json()).imports['@grasdouble/slm_parcel_projects']).toBe(
    'http://localhost:4103/projects.mjs'
  );
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  expect(xml).toContain('https://sebastien-lemouillour.fr/contact/sitemap.xml');
  expect(xml).toContain('https://sebastien-lemouillour.fr/experience/sitemap.xml');
  expect(xml).toContain('https://sebastien-lemouillour.fr/projects/sitemap.xml');
  expect(xml).toContain('https://sebastien-lemouillour.fr/skills/sitemap.xml');
  expect(xml).not.toContain('/learn/sitemap.xml');
  expect(xml).not.toContain('/ai-chatbot/sitemap.xml');
  expect(xml).not.toContain('/professional-experience/sitemap.xml');
});

test('declares the own URL of each page as its only canonical', async ({ page, request }) => {
  const readUrls = () =>
    page.evaluate(() => ({
      canonicals: Array.from(document.querySelectorAll('link[rel="canonical"]'), (link) => link.href),
      social: new URL(document.querySelector('meta[property="og:url"]').content).href,
    }));

  // A canonical in the original HTML would contradict the one that each page sets.
  expect(await (await request.get('/')).text()).not.toContain('rel="canonical"');

  for (const [name, path] of [
    ['home', '/'],
    ['experience', '/experience'],
    ['skills', '/skills'],
    ['projects', '/projects'],
    ['contact', '/contact'],
  ]) {
    const url = `https://sebastien-lemouillour.fr${path}`;
    const sitemap = await readFile(resolve(root, `packages/parcels/${name}/dist/sitemap.xml`), 'utf8');
    expect(sitemap).toContain(`<loc>${url}</loc>`);
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect.poll(readUrls, path).toEqual({ canonicals: [url], social: url });
  }

  await page.goto('/experience/?utm_source=nav');
  await expect(page.getByRole('heading', { level: 1, name: 'Expérience' })).toBeVisible();
  const experience = 'https://sebastien-lemouillour.fr/experience';
  await expect.poll(readUrls).toEqual({ canonicals: [experience], social: experience });
  await page.getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page.getByRole('main', { name: 'Contact' })).toBeFocused();
  const contact = 'https://sebastien-lemouillour.fr/contact';
  await expect.poll(readUrls).toEqual({ canonicals: [contact], social: contact });
});

test('keeps the Portfolio intro still and its shortcuts usable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/');
  const hero = page.locator('#hero');
  const portfolio = page.locator('#lufa-home');
  const glyphs = portfolio.locator('canvas.portfolio-glyph-field');
  await expect(glyphs).toBeVisible();
  const stillFrame = await glyphs.evaluate((canvas) => canvas.toDataURL());
  await page.mouse.move(160, 300);
  await hero.locator('svg[aria-hidden="true"]').hover();
  expect(await glyphs.evaluate((canvas) => canvas.toDataURL())).toBe(stillFrame);
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Sébastien Le Mouillour');
  const skills = hero.getByRole('link', { name: 'Compétences', exact: true });
  await skills.focus();
  await expect(skills).toBeFocused();
  expect(await portfolio.evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await skills.press('Enter');
  await expect(page).toHaveURL('/skills');
  await expect(page.locator('#lufa-container')).not.toHaveAttribute('data-portfolio-transition');
  await expect(page.getByRole('main', { name: 'Compétences techniques' })).toBeFocused();
  await expect(glyphs).toHaveCount(0);
  expect(await page.locator('#hero').evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
});

test('animates the Portfolio glyph field and sends ripples from the completed logo only', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1100, height: 760 });
  await page.goto('/');
  const glyphs = page.locator('canvas.portfolio-glyph-field');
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
  await expect(page).toHaveURL('/projects');
  await expect(glyphs).toHaveCount(0);
});

test('loads only the Experience and language parcels and preserves the query', async ({ page }) => {
  const loaded = new Set();
  page.on('request', (request) => {
    const name = getParcelName(request);
    if (name) loaded.add(name);
  });
  await page.goto('/experience/?utm_source=nav');
  await expect(page).toHaveURL('/experience/?utm_source=nav');
  await expect(page.getByRole('heading', { name: 'Expérience', exact: true })).toBeInViewport();
  expect([...loaded].sort()).toEqual(['experience', 'language-switcher']);
  await expect(page).toHaveTitle('Expérience — Sébastien Le Mouillour');
  const socialUrl = page.locator('meta[property="og:url"]');
  await expect(socialUrl).toHaveAttribute('content', 'https://sebastien-lemouillour.fr/experience');
  await expect(page.locator('#startup-error')).toBeHidden();
});

test('supports Portfolio navigation without a reload and preserves browser history', async ({ page }) => {
  await page.goto('/experience');
  await expect(page).toHaveURL('/experience');
  await expect(page.getByRole('heading', { name: 'Expérience', exact: true })).toBeInViewport();
  await expect(page.locator('html')).toHaveAttribute('data-portfolio-ready', '');
  const timeOrigin = await page.evaluate(() => performance.timeOrigin);
  const loader = page.locator('#lufa-loader');
  await loader.evaluate((element) => {
    element.dataset.visibleDuringNavigation = 'false';
    const observer = new MutationObserver(() => {
      if (element.classList.contains('visible')) element.dataset.visibleDuringNavigation = 'true';
    });
    observer.observe(element, { attributes: true, attributeFilter: ['class'] });
  });
  const navigation = page.getByRole('navigation', { name: 'Sections du portfolio' });
  const contact = navigation.getByRole('link', { name: 'Contact' });
  await contact.hover();
  await expect(contact).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  const textColor = await page.getByRole('heading', { name: 'Expérience', exact: true }).evaluate((heading) => {
    return getComputedStyle(heading).color;
  });
  await expect(contact).toHaveCSS('color', textColor);
  await expect
    .poll(() => contact.locator('.portfolio-nav-label').evaluate((label) => getComputedStyle(label, '::after').scale))
    .toMatch(/^1(?: 1)?$/);
  await contact.click();
  await expect(page).toHaveURL('/contact');
  await expect(page.getByRole('heading', { name: 'Contact', exact: true })).toBeInViewport();
  await expect(page).toHaveTitle('Contact — Sébastien Le Mouillour');
  const socialUrl = page.locator('meta[property="og:url"]');
  await expect(socialUrl).toHaveAttribute('content', 'https://sebastien-lemouillour.fr/contact');
  await expect(navigation.getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('main', { name: 'Contact' })).toBeFocused();
  await expect(loader).toHaveAttribute('data-visible-during-navigation', 'false');
  await expect(page.locator('#lufa-container')).not.toHaveCSS('animation-name', 'portfolio-startup-reveal');
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(timeOrigin);
  await page.goBack();
  await expect(page).toHaveURL('/experience');
  await expect(page.getByRole('heading', { level: 1, name: 'Expérience' })).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL('/contact');
  await navigation.getByRole('link', { name: 'Accueil' }).press('Enter');
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Sébastien Le Mouillour' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Contact', exact: true })).toHaveCount(0);
  await page.goto('/skills');
  await expect(page).toHaveURL('/skills');
  await expect(page.getByRole('heading', { level: 1, name: 'Compétences techniques' })).toBeVisible();
});

test('loads only the Portfolio and language parcels at 320 pixels', async ({ page }) => {
  const loaded = new Set();
  page.on('request', (request) => {
    const name = getParcelName(request);
    if (name) loaded.add(name);
  });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/');
  await expect(page.locator('#lufa-home h1')).toBeInViewport();
  expect([...loaded].sort()).toEqual(['home', 'language-switcher']);
  const preferences = page.getByRole('group', { name: 'Langue' });
  await expect(preferences.getByRole('button')).toHaveText(['FR', 'EN']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('opens Contact directly without downloading the landing page parcel', async ({ page }) => {
  const loaded = new Set();
  page.on('request', (request) => {
    const name = getParcelName(request);
    if (name) loaded.add(name);
  });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/contact/');
  await expect(page.getByRole('heading', { level: 1, name: 'Contact' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Télécharger le CV (PDF)' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute('aria-current', 'page');
  expect([...loaded].sort()).toEqual(['contact', 'language-switcher']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.getByRole('link', { name: 'Expérience', exact: true }).press('Enter');
  await expect(page.getByRole('main', { name: 'Expérience' })).toBeFocused();
  await expect(page).toHaveURL('/experience');
  await page.goBack();
  await expect(page.getByRole('main', { name: 'Contact' })).toBeFocused();
  await expect(page).toHaveURL('/contact/');
});

test('opens section anchors from the canonical routes', async ({ page }) => {
  await page.goto('/projects?utm_source=nav#kitia');
  await expect(page).toHaveURL('/projects?utm_source=nav#kitia');
  await expect(page.locator('#lufa-home #kitia h2')).toBeInViewport();
  await page.goto('/projects#grasdouble');
  await expect(page.getByRole('heading', { name: 'Grasdouble', exact: true })).toBeInViewport();
  await page.goto('/experience#responsibilities');
  await expect(page).toHaveURL('/experience#responsibilities');
  await expect(page.getByRole('heading', { name: 'Domaines d’intervention' })).toBeInViewport();
  const responsibilities = page.getByRole('region', { name: 'Domaines d’intervention' });
  await expect(responsibilities.getByRole('heading', { level: 3 }).first()).toHaveText('Référent IA');
  await expect(responsibilities.getByText(/formations.*bonnes pratiques/)).toBeVisible();
  await page.getByRole('button', { name: 'EN — English' }).click();
  const areasOfFocus = page.getByRole('region', { name: 'Areas of focus' });
  await expect(areasOfFocus.getByRole('heading', { level: 3 }).first()).toHaveText('AI point of contact');
  await expect(areasOfFocus.getByText(/training.*best practices/)).toBeVisible();
});

test('leaves retired routes and homepage hashes without redirects', async ({ page }) => {
  for (const url of [
    '/studio/experience',
    '/studio/skills',
    '/studio/projects',
    '/studio/contact?utm_source=legacy#contact',
    '/signal/contact',
    '/editorial',
    '/graphic',
  ]) {
    await page.goto(url);
    await expect(page.getByRole('group', { name: 'Langue' })).toBeVisible();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('main')).toHaveCount(0);
  }

  await page.goto('/#skills');
  await expect(page.getByRole('heading', { level: 1, name: 'Sébastien Le Mouillour' })).toBeVisible();
  await expect(page).toHaveURL('/#skills');
});

test('loads only the Projects and language parcels and opens case studies from their cards', async ({ page }) => {
  const loaded = new Set();
  page.on('request', (request) => {
    const name = getParcelName(request);
    if (name) loaded.add(name);
  });
  await page.goto('/projects');
  const cards = page.getByRole('region', { name: 'Projets à découvrir' });
  await expect(cards).toBeVisible();
  expect([...loaded].sort()).toEqual(['language-switcher', 'projects']);
  await expect(page).toHaveTitle('Projets — Sébastien Le Mouillour');
  const socialUrl = page.locator('meta[property="og:url"]');
  await expect(socialUrl).toHaveAttribute('content', 'https://sebastien-lemouillour.fr/projects');
  const kitiaImage = cards.getByRole('link', { name: 'Kitia', exact: true }).locator('img');
  await expect.poll(() => kitiaImage.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);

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

    await expect(page).toHaveURL(`/projects#${id}`);
    const detail = page.getByRole('region', { name, exact: true });
    await expect(detail).toBeFocused();
    await expect(detail.getByRole('heading', { name, exact: true })).toBeInViewport();

    await page.goBack();
    await expect(page).toHaveURL('/projects');
  }
});

test('keeps the language when navigating between Portfolio pages', async ({ page }) => {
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
  await expect(page).toHaveURL('/experience');
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport();

  await page.getByRole('button', { name: 'FR — Français' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.getByRole('heading', { name: 'Expérience', exact: true })).toBeVisible();
});

for (const { visitor, languages, saved, expected } of [
  { visitor: 'an American English browser', languages: ['en-US'], expected: 'en' },
  { visitor: 'a British English browser', languages: ['en-GB'], expected: 'en' },
  { visitor: 'an English browser that also accepts French', languages: ['en-US', 'fr-FR', 'fr'], expected: 'en' },
  { visitor: 'a French browser', languages: ['fr-FR'], expected: 'fr' },
  { visitor: 'a Canadian French browser', languages: ['fr-CA'], expected: 'fr' },
  { visitor: 'a German browser that also accepts French', languages: ['de-DE', 'fr-FR'], expected: 'fr' },
  { visitor: 'a German browser that also accepts English', languages: ['de-DE', 'en-US'], expected: 'en' },
  { visitor: 'a browser without a supported language', languages: ['de-DE', 'es-ES'], expected: 'en' },
  { visitor: 'an English browser with French saved', languages: ['en-US'], saved: 'fr', expected: 'fr' },
  { visitor: 'a French browser with English saved', languages: ['fr-FR'], saved: 'en', expected: 'en' },
]) {
  test.describe(`for ${visitor}`, () => {
    // The locale also drives the default format of dates.
    test.use({ locale: languages[0] });

    test(`opens in ${expected === 'en' ? 'English' : 'French'}`, async ({ page }) => {
      await setVisitorLanguages(page, languages, saved);
      const isEnglish = expected === 'en';

      await page.goto('/contact');
      const cv = page.getByRole('link', { name: isEnglish ? 'Download CV (PDF)' : 'Télécharger le CV (PDF)' });
      await expect(cv).toHaveAttribute('href', `/cv/${expected}.pdf`);

      await page.goto('/experience');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(isEnglish ? 'Experience' : 'Expérience');
      await expect(page.locator('html')).toHaveAttribute('lang', expected);
      const pressed = page.getByRole('group').getByRole('button', { pressed: true });
      await expect(pressed).toHaveAccessibleName(isEnglish ? 'EN — English' : 'FR — Français');
      await expect(page.locator('time[datetime="2023-09"]')).toHaveText(isEnglish ? 'Sep 2023' : 'sept. 2023');
    });
  });
}

test('keeps the selected language button tinted in every interaction state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/experience');
  const selected = page.getByRole('button', { name: 'FR — Français' });
  const other = page.getByRole('button', { name: 'EN — English' });
  await expect(selected).toHaveAttribute('aria-pressed', 'true');
  const [tint, text] = await page.locator('#lufa-home').evaluate((element) => {
    const probe = element.appendChild(document.createElement('span'));
    probe.style.backgroundColor = 'color-mix(in srgb, var(--portfolio-accent) 18%, var(--portfolio-surface))';
    probe.style.color = 'var(--portfolio-text)';
    const { backgroundColor, color } = getComputedStyle(probe);
    probe.remove();
    return [backgroundColor, color];
  });

  await expect.soft(selected, 'at rest').toHaveCSS('background-color', tint);
  await expect.soft(other, 'at rest').not.toHaveCSS('background-color', tint);
  await selected.focus();
  await expect.soft(selected, 'on focus').toHaveCSS('background-color', tint);
  await selected.hover();
  await expect.soft(selected, 'on hover').toHaveCSS('background-color', tint);
  await page.mouse.down();
  await expect.soft(selected, 'while pressed').toHaveCSS('background-color', tint);
  await page.mouse.up();

  await other.hover();
  await page.mouse.down();
  await expect.soft(other, 'while pressed').toHaveCSS('color', text);
  await expect.soft(other, 'while pressed').not.toHaveCSS('background-color', tint);
});

test('tells the selected language button apart in forced colors, even when focused', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await page.goto('/experience');
  const buttons = page.getByRole('group', { name: 'Langue' }).getByRole('button');
  await expect(buttons).toHaveCount(2);
  const [selectedItem, selectedItemText] = await page.locator('#lufa-home').evaluate((element) => {
    const probe = element.appendChild(document.createElement('span'));
    probe.style.cssText = 'forced-color-adjust: none; background-color: SelectedItem; color: SelectedItemText';
    const { backgroundColor, color } = getComputedStyle(probe);
    probe.remove();
    return [backgroundColor, color];
  });
  const selected = buttons.and(page.locator('[aria-pressed="true"]'));
  const other = buttons.and(page.locator('[aria-pressed="false"]'));
  for (const focused of [selected, other]) {
    await focused.focus();
    await expect(selected).toHaveCSS('background-color', selectedItem);
    await expect(selected).toHaveCSS('color', selectedItemText);
    await expect(other).not.toHaveCSS('background-color', selectedItem);
  }
});

test('downloads the French and English application CVs only from Contact', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Expérience' })).toBeVisible();
  await expect(page.getByRole('link', { name: /CV \(PDF\)/i })).toHaveCount(0);

  await page.getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page).toHaveURL('/contact');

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
  const glyphs = page.locator('canvas.portfolio-glyph-field');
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
  test(`places the language switch over internal Portfolio pages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.goto('/projects');
    const preferences = page.getByRole('group', { name: 'Langue' });
    const navigation = page.getByRole('navigation', { name: 'Sections du portfolio' });
    await expect(preferences).toBeInViewport();
    await expect(navigation).toBeInViewport();

    const portfolio = await page.locator('#lufa-home').boundingBox();
    const switcher = await preferences.boundingBox();
    const links = await navigation.boundingBox();
    expect(portfolio.y).toBe(0);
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

test('keeps bilingual Portfolio section headings aligned at mobile and desktop widths', async ({ page }) => {
  const routes = [
    { path: '/experience', titles: { fr: 'Expérience', en: 'Experience' } },
    { path: '/skills', titles: { fr: 'Compétences techniques', en: 'Technical skills' } },
    { path: '/projects', titles: { fr: 'Projets', en: 'Projects' } },
    { path: '/contact', titles: { fr: 'Contact', en: 'Contact' } },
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
  await page.goto('/experience');
  const disclosure = page.getByText('Voir le début de mon parcours', { exact: true });
  const firstRole = page.getByRole('heading', { name: /Im’Info/ });
  await expect(firstRole).toBeHidden();
  await disclosure.press('Enter');
  await expect(firstRole).toBeVisible();
});

test('reveals the skills tiles in sequence when motion is enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/skills');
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
  await page.goto('/skills');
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
  await page.goto('/skills');
  const tiles = page.getByRole('region', { name: 'Compétences techniques' }).getByRole('listitem');
  await expect(tiles).toHaveCount(34);
  await expect(tiles.last()).toHaveCSS('opacity', '1');
  // A motion created paused cannot finish, and leave getAnimations(), before the test reads it.
  await page.addStyleTag({
    content: '.portfolio-skill-icon, .portfolio-skill-icon * { animation-play-state: paused !important; }',
  });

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

test('loads only the Skills and language parcels and keeps the catalog readable on mobile', async ({ page }) => {
  const loaded = new Set();
  page.on('request', (request) => {
    const name = getParcelName(request);
    if (name) loaded.add(name);
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/skills');
  const skills = page.getByRole('region', { name: 'Compétences techniques' });
  await expect(page.getByRole('heading', { level: 1, name: 'Compétences techniques' })).toBeInViewport();
  expect([...loaded].sort()).toEqual(['language-switcher', 'skills']);
  await expect(page).toHaveTitle('Compétences techniques — Sébastien Le Mouillour');
  const socialUrl = page.locator('meta[property="og:url"]');
  await expect(socialUrl).toHaveAttribute('content', 'https://sebastien-lemouillour.fr/skills');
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
  await expect(page).toHaveURL('/skills');
  await expect(page.getByRole('main', { name: 'Technical skills' })).toBeFocused();
  await expect(page.getByRole('heading', { level: 1, name: 'Technical skills' })).toBeInViewport();
});

test('keeps the footer links in the readable accent color on hover', async ({ page }) => {
  await page.goto('/experience');
  const accent = await page.locator('#lufa-home').evaluate((element) => {
    const probe = element.appendChild(document.createElement('span'));
    probe.style.color = 'var(--portfolio-accent)';
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  });
  for (const name of ['Code du site', 'Haut de page']) {
    const link = page.getByRole('contentinfo').getByRole('link', { name });
    await link.hover();
    await expect.soft(link).toHaveCSS('color', accent);
    await expect.soft(link).toHaveCSS('text-decoration-color', accent);
    const contrast = await link.evaluate((element) => {
      const luminance = (color) => {
        const [red, green, blue] = color.match(/\d+/g).map((value) => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
      };
      const text = luminance(getComputedStyle(element).color);
      const background = luminance(getComputedStyle(element.closest('#lufa-home')).backgroundColor);
      return (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05);
    });
    expect.soft(contrast, `Contrast of "${name}"`).toBeGreaterThanOrEqual(4.5);
  }
});

test('offers a footer return link appropriate to each portfolio page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  const footer = page.getByRole('contentinfo');
  for (const path of ['/experience', '/projects']) {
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
