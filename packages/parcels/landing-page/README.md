# @grasdouble/slm_parcel_landing-page

The single-page professional portfolio for Sébastien Le Mouillour: frontend engineering profile, career timeline, Kitia case study, link to the Grasdouble project catalog, and contact.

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

The [container](../../slm-container/) loads this parcel at `/`. The career timeline is available at `/#experience`.
