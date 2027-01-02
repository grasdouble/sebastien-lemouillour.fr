# @grasdouble/slm_parcel_experience

## 1.0.2

### Patch Changes

- ccc1898: fix: offer the audience measurement privacy window.
- Updated dependencies [ccc1898]
  - @grasdouble/slm_shared@3.0.0

## 1.0.1

### Patch Changes

- b69b9b5: fix: open the site in the visitor's language and show which language is selected. A browser set to regional English, such as American English, now gets the English site instead of the French one. English is also the default when the browser lists neither French nor English, in the text shown before the site has loaded, and in link previews. A French browser still gets French, and a saved choice still wins. The dates on Experience and the CV on Contact follow the language of the page from the first load. The selected language button keeps its tint on hover, press and focus, stands out in forced colors, and the other button stays readable while pressed. Each page now gives search engines its own address as the canonical URL, instead of the address of the home page.
- 253ead4: chore: update the Lufa Design System to 4.2.0. The footer links get a thicker underline on hover and keyboard focus, and the solid buttons keep a visible edge in forced colors. The container stylesheet and the import map must use the same version of the design system, so deploy both together. The footer links now keep the readable accent color on hover instead of turning dark blue.
- Updated dependencies [b69b9b5]
  - @grasdouble/slm_shared@2.0.1

## 1.0.0

### Major Changes

- f98fe98: feat: publish French and English application CVs with a print-friendly Portfolio layout and offer the localized PDF download on the Contact page.

  feat: isolate each Portfolio page in its own parcel.

  feat!: publish the portfolio sections at `/experience`, `/skills`, `/projects`, and `/contact` without redirects from retired URLs.

### Patch Changes

- Updated dependencies [f98fe98]
  - @grasdouble/slm_shared@2.0.0
