# @grasdouble/slm_shared

Shared hooks and utilities for `sebastien-lemouillour.fr` parcels.

## Installation

This package is consumed as a workspace dependency:

```json
"@grasdouble/slm_shared": "workspace:*"
```

---

## API

### `usePageSeo`

React hook that updates the document title, the description, the Open Graph meta tags and the canonical link.

```ts
import { usePageSeo } from '@grasdouble/slm_shared';

usePageSeo({
  title: 'My Page',
  description: 'Page description',
  url: 'https://sebastien-lemouillour.fr/my-page',
});
```

**Props**

| Prop          | Type     | Required | Default | Description                                |
| ------------- | -------- | -------- | ------- | ------------------------------------------ |
| `title`       | `string` | ✅       | —       | Page title (`document.title` + `og:title`) |
| `description` | `string` | ✅       | —       | Meta description + `og:description`        |
| `url`         | `string` | ✅       | —       | Page URL (canonical link + `og:url`)       |
