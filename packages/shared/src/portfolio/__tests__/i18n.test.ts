import i18next from 'i18next';
import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.doUnmock('i18next');
  vi.resetModules();
  vi.restoreAllMocks();
  localStorage.clear();
  document.documentElement.lang = '';
});

it('adds portfolio resources to the initialized container singleton', async () => {
  const addResourceBundle = vi.fn();
  const i18n = { isInitialized: true, addResourceBundle };
  vi.doMock('i18next', () => ({ default: i18n }));

  // Import after installing the mock to exercise the fresh initialization branch.
  const { default: configuredI18n, NAMESPACE } = await import('../i18n');

  expect(configuredI18n).toBe(i18n);
  expect(NAMESPACE).toBe('portfolio');
  expect(addResourceBundle).toHaveBeenNthCalledWith(1, 'fr', 'portfolio', expect.any(Object), true, true);
  expect(addResourceBundle).toHaveBeenNthCalledWith(2, 'en', 'portfolio', expect.any(Object), true, true);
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
  const { default: i18n } = await import('../i18n');

  expect(i18n.language).toBe(expected);
  await vi.waitFor(() => expect(document.documentElement.lang).toBe(expected));
});

it('initializes the local instance and synchronizes document language changes', async () => {
  const languageListeners: ((language: string) => void)[] = [];
  const i18n = {
    isInitialized: false,
    language: 'fr-FR',
    use: vi.fn(() => i18n),
    init: vi.fn().mockResolvedValue(undefined),
    on: vi.fn((_event: string, listener: (language: string) => void) => {
      languageListeners.push(listener);
      return i18n;
    }),
    changeLanguage: vi.fn((language: string) => {
      i18n.language = language;
      languageListeners.forEach((listener) => listener(language));
    }),
  };
  vi.doMock('i18next', () => ({ default: i18n }));
  document.documentElement.lang = '';

  // Import after installing the mock to exercise the fresh initialization branch.
  const { default: configuredI18n } = await import('../i18n');

  expect(configuredI18n).toBe(i18n);
  expect(i18n.use).toHaveBeenCalledTimes(2);
  expect(i18n.init).toHaveBeenCalledWith(expect.objectContaining({ fallbackLng: 'en', supportedLngs: ['fr', 'en'] }));
  expect(i18n.on).toHaveBeenCalledWith('languageChanged', expect.any(Function));
  await vi.waitFor(() => expect(document.documentElement.lang).toBe('fr'));

  window.dispatchEvent(new CustomEvent('lufa:lang-change', { detail: { lang: 'en-US' } }));

  expect(i18n.changeLanguage).toHaveBeenCalledWith('en-US');
  expect(document.documentElement.lang).toBe('en');
});
