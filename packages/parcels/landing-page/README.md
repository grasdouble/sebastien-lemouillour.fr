# @grasdouble/slm_parcel_landing-page

Studio is Sébastien Le Mouillour’s professional portfolio: a minimal home page and dedicated views for experience, technical skills, projects, and contact.

## Technology Stack

- **React** - UI framework
- **TypeScript** - Type safety
- **Single-SPA** - Microfrontend lifecycle
- **Vite** - Build tool
- **Lufa Design System** - Shared UI components
- **Vanilla CSS** - CSS Modules for styling

## Development

```bash
# Start standalone dev server
pnpm --filter @grasdouble/slm_parcel_landing-page dev

# Or start with main container
pnpm slm:dev

# Build
pnpm --filter @grasdouble/slm_parcel_landing-page build
```

## Integration

The [container](../../slm-container/) loads Studio at `/` and under `/studio/experience`, `/studio/skills`, `/studio/projects`, and `/studio/contact`. Legacy links such as `/#experience` and `/#kitia` open the corresponding view.
