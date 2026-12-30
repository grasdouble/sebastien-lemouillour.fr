/** Shared by the container and by the parcels' dev servers, so that both choose the same language. */
export const languageOptions = {
  fallbackLng: 'fr',
  supportedLngs: ['fr', 'en'],
  detection: {
    // i18next looks for an exact match in the whole detected list before it tries "en" for "en-US",
    // and that list ends with the "fr" of <html lang="fr">.
    convertDetectedLanguage: (language: string) => language.split('-')[0],
  },
};
