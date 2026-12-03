import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Cluster } from '@grasdouble/lufa_design-system';

export const LANG_CHANGE_EVENT = 'lufa:lang-change';

export function LangSwitcher() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language.startsWith('fr') ? 'fr' : 'en';

  const changeLang = (lang: string) => {
    void i18n.changeLanguage(lang);
    window.dispatchEvent(new CustomEvent(LANG_CHANGE_EVENT, { detail: { lang } }));
  };

  return (
    <Cluster spacing="tight">
      <Button
        appearance={currentLang === 'fr' ? 'solid' : 'ghost'}
        variant="neutral"
        size="sm"
        radius="full"
        aria-pressed={currentLang === 'fr'}
        onClick={() => changeLang('fr')}
        lang="fr"
        aria-label="FR — Français"
      >
        FR
      </Button>
      <Button
        appearance={currentLang === 'en' ? 'solid' : 'ghost'}
        variant="neutral"
        size="sm"
        radius="full"
        aria-pressed={currentLang === 'en'}
        onClick={() => changeLang('en')}
        lang="en"
        aria-label="EN — English"
      >
        EN
      </Button>
    </Cluster>
  );
}
