---
'@grasdouble/slm-container': minor
'@grasdouble/slm-vendors': major
'@grasdouble/slm_parcel_header-bar': minor
'@grasdouble/slm_parcel_landing-page': minor
'@grasdouble/slm_parcel_signal': minor
'@grasdouble/slm_plugin_vite_import-map-injector': patch
'@grasdouble/slm_plugin_vite_react-preamble': patch
'@grasdouble/slm_plugin_vite_sitemap-generator': patch
'@grasdouble/slm_shared': patch
---

chore: update the workspace dependencies, including Lufa and the build and test tools. Upgrade the shared vendor bundles to i18next 27 and react-i18next 18. Consumers of those bundles should upgrade the two together.

feat: present the professional profile, career timeline, and Kitia case study on a single page. Link to the Grasdouble project catalog and preserve existing experience links.

feat: offer two independently routed portfolio experiences: the Studio CV at the canonical URL and the Signal index with dedicated views.

style: make Studio the default appearance, with a more compact profile, easier-to-scan responsibilities, and a larger Kitia screenshot.

style: lead with the career timeline in Studio, highlight the current Qlik role, and keep earlier milestones easy to scan on narrow screens.

feat: explain Kitia’s review-before-install workflow in Studio and link the illustrated Grasdouble card directly to the project catalog.

feat: give Signal a descriptive section index and keep navigation available across its dedicated views.

feat: walk through Kitia’s search, preview, and install controls using the annotated terminal capture in Signal.

feat: give the Signal Grasdouble page separate links to the project catalog and public GitHub repositories without repeating either listing.

feat: present Signal’s career as a dated journal with a current Qlik role, previous milestones, and a collapsible archive.

style: give the Signal profile a clearer identity card, a scannable list of professional focus areas, and a separate personal note.

style: make LinkedIn the primary contact action in Signal and label the two GitHub profiles with their handles.

style: give the Signal home a compact introduction, a responsive section index, and a terminal preview for the Kitia case study.

style: remove the shared sticky navigation and keep only compact version and language controls above Studio and Signal.

feat: share a quiet footer across Studio and Signal with the site source and a return link appropriate to each view.

feat: show documented technical skills in grouped, responsive tiles on the Signal profile without proficiency scores.

style: use locally bundled brand icons, architecture pictograms, and consistent tile sizes in Signal’s skills grid.

feat: show the shared technical skills in Studio with compact horizontal tiles and a direct link from the profile.

style: give the Experience, Skills, and Contact links in the Studio profile a consistent appearance.

feat: add Experience, Skills, and Contact shortcuts to the Signal profile card.

style: group the Signal index into career, projects, and contact, with an illustrated Kitia entry.

style: simplify the Signal sidebar, distinguish the active view, and use a compact menu above the content on narrow screens.

feat: add Oxlint, Oxfmt, and an AI group with assistants, agent creation, and skill authoring to both portfolios.

feat: add i18n to the technical skills catalog.

feat: add Storybook, TanStack Router, and terminal interfaces to the technical skills catalog.
