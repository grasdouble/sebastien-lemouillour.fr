import React from 'react';
import { useTranslation } from 'react-i18next';

import { Link } from '@grasdouble/lufa_design-system';
import { usePageSeo } from '@grasdouble/slm_shared';
import { PORTFOLIO_NAME } from '@grasdouble/slm_shared/portfolio';

import '@grasdouble/slm_shared/portfolio-i18n';
import './Portfolio.css';

import { HeroSection } from './components/sections/HeroSection/HeroSection';
import { PortfolioPointerField } from './PortfolioPointerField';

function App() {
  const { t } = useTranslation('portfolio');
  usePageSeo({
    title: t('seo.title'),
    description: t('seo.description'),
    url: 'https://sebastien-lemouillour.fr',
  });

  return (
    <div id="lufa-home">
      <PortfolioPointerField />
      <main id="hero" tabIndex={-1} aria-label={PORTFOLIO_NAME} className="portfolio-main" data-portfolio-home="">
        <HeroSection />
      </main>
      <p className="portfolio-privacy">
        {/* The measurement script opens its privacy window from this attribute. */}
        <Link href="#" variant="underline" data-patoune-privacy="">
          {t('footer.privacy')}
        </Link>
      </p>
    </div>
  );
}

export default App;
