---
'@grasdouble/slm-container': patch
'@grasdouble/slm_shared': patch
'@grasdouble/slm_parcel_contact': patch
'@grasdouble/slm_parcel_experience': patch
'@grasdouble/slm_parcel_language-switcher': patch
---

fix: open the site in the visitor's language and show which language is selected. A browser set to regional English, such as American English, now gets the English site instead of the French one. English is also the default when the browser lists neither French nor English, in the text shown before the site has loaded, and in link previews. A French browser still gets French, and a saved choice still wins. The dates on Experience and the CV on Contact follow the language of the page from the first load. The selected language button keeps its tint on hover, press and focus, stands out in forced colors, and the other button stays readable while pressed. Each page now gives search engines its own address as the canonical URL, instead of the address of the home page.
