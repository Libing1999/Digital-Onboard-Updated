# Assets
# PR pipeline test
Static assets that are imported by components (images, illustrations, fonts) belong here,
grouped by kind — for example `images/`, `icons/`, `fonts/`.

`images/` holds three **placeholder** isometric illustrations used by the identity step —
`id-front-placeholder.svg`, `id-back-placeholder.svg`, `liveness-check-placeholder.svg`. They
approximate the composition of the reference artwork (tilted ID card / person on a purple-to-blue
platform); replace them with the real exports and update
[`services/identityVerificationContent.ts`](../services/identityVerificationContent.ts).

Otherwise the screens need no bitmap assets:

- **Brand mark** — rendered as text + inline SVG chevron by
  [`components/Logo/Logo.tsx`](../components/Logo/Logo.tsx). It is a **placeholder**: drop the
  official `network` wordmark SVG into `assets/images/` and swap the markup in `Logo.tsx`.
- **Icons** — from [`lucide-react`](https://lucide.dev) (tree-shaken, only the icons used are bundled).
- **Favicon** — `public/favicon.svg`, also a placeholder derived from the brand colours.

Files that must keep a stable URL and are not imported by code (favicon, robots.txt) go in
`/public` instead, not here.
