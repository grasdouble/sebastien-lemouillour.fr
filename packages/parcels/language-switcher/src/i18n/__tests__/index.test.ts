import i18next from 'i18next';
import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.doUnmock('i18next');
  vi.resetModules();
  vi.restoreAllMocks();
  localStorage.clear();
  document.documentElement.lang = '';
});

it.each([
  { visitor: 'a regional English browser', languages: ['en-US'], htmlLang: 'fr', expected: 'en' },
  { visitor: 'a browser without a supported language', languages: ['de-DE', 'es-ES'], htmlLang: 'fr', expected: 'en' },
  { visitor: 'a German browser that accepts French', languages: ['de-DE', 'fr-FR'], htmlLang: 'en', expected: 'fr' },
])('starts the dev server in "$expected" for $visitor', async ({ languages, htmlLang, expected }) => {
  document.documentElement.lang = htmlLang;
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(languages[0]);
  // The real singleton would stay initialized from one case to the next.
  vi.doMock('i18next', () => ({ default: i18next.createInstance() }));

  // Import after setting the browser languages, which i18next reads when it starts.
  const { default: i18n } = await import('..');

  expect(i18n.language).toBe(expected);
  await vi.waitFor(() => expect(document.documentElement.lang).toBe(expected));
});
