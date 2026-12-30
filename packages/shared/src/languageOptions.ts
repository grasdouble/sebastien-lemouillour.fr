/** Shared by the container, its startup error and the parcels' dev servers, so that all choose the same language. */
export const languageOptions = {
  fallbackLng: 'en',
  supportedLngs: ['fr', 'en'],
  detection: {
    // The default order also reads <html lang>, which declares the language of the static page, not a visitor's choice.
    order: ['querystring', 'localStorage', 'navigator'],
    lookupQuerystring: 'lng',
    lookupLocalStorage: 'i18nextLng',
    // i18next looks for an exact match in the whole detected list before it tries "en" for "en-US",
    // so a browser that lists "en-US, fr-FR, fr" would get French.
    convertDetectedLanguage: (language: string) => language.split('-')[0],
  },
};
