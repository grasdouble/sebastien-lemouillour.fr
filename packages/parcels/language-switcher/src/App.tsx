import React from 'react';
import { useTranslation } from 'react-i18next';

import { LangSwitcher } from '@grasdouble/slm_shared';

import './i18n';

import styles from './App.module.css';

function App() {
  const { t } = useTranslation('language-switcher');

  return (
    <div className={styles.preferences}>
      <div className={styles.switcher} role="group" aria-label={t('language.label')}>
        <LangSwitcher />
      </div>
    </div>
  );
}

export default App;
