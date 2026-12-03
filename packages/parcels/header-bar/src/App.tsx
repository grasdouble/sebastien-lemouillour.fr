import React from 'react';
import { useTranslation } from 'react-i18next';

import { Cluster } from '@grasdouble/lufa_design-system';
import { LangSwitcher } from '@grasdouble/slm_shared';

import './i18n';

import styles from './App.module.css';
import { ThemeSelector } from './components';

function App() {
  const { t } = useTranslation('header-bar');

  return (
    <div className={styles.preferences} role="group" aria-label={t('preferences.label')}>
      <Cluster spacing="compact" align="center" justify="flex-end">
        <ThemeSelector />
        <LangSwitcher />
      </Cluster>
    </div>
  );
}

export default App;
