/**
 * Public routes prerendered to static HTML at build time
 * (`scripts/prerender.mjs`). Only routes whose first paint does not depend on
 * URL params belong here — dynamic routes (`/properties/:slug`), staff routes
 * and the 404 are served the empty SPA shell (`spa.html`) and render
 * client-side as before. See docs/architecture.md §Rendering.
 */
export const PRERENDER_ROUTES = [
  '/',
  '/properties',
  '/services',
  '/about',
  '/contact',
  '/areas',
  '/list-your-property',
  '/privacy',
  '/terms',
] as const;

/**
 * Whether the browser can hydrate the prerendered HTML for this location: the
 * path must be a prerendered one and carry no query string (a filtered
 * `/properties?…` view renders different markup than the prerendered default).
 */
export function canHydrate(pathname: string, search: string): boolean {
  return search === '' && (PRERENDER_ROUTES as readonly string[]).includes(pathname);
}
