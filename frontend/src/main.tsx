import { startTransition, StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';

import '@fontsource-variable/fraunces';
import '@fontsource-variable/inter';

import { App, router } from '@/app/App';
import { canHydrate } from '@/app/prerenderRoutes';
import '@/lib/env';
import '@/styles/index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

/** Resolves once the router has loaded the matched routes' lazy modules. */
function routerReady(): Promise<void> {
  if (router.state.initialized) return Promise.resolve();
  return new Promise((resolve) => {
    const unsubscribe = router.subscribe((state) => {
      if (state.initialized) {
        unsubscribe();
        resolve();
      }
    });
  });
}

// Public static routes arrive prerendered (scripts/prerender.mjs): hydrate
// that HTML — but only once the page module is loaded, so hydration completes
// in a single pass (see `page()` in app/router.tsx). Everything else gets the
// empty SPA shell (spa.html) and renders from scratch, as does a prerendered
// path opened with a query string, whose markup would not match the
// prerendered default (createRoot replaces it).
/** Head tags written by <Seo> into a prerendered page (see components/Seo.tsx). */
const PRERENDERED_HEAD_TAGS = [
  'title',
  'meta[name="description"]',
  'meta[name="robots"]',
  'meta[property^="og:"]',
  'meta[name^="twitter:"]',
  'link[rel="canonical"]',
  'script[type="application/ld+json"]',
].join(', ');

if (rootElement.hasChildNodes() && canHydrate(window.location.pathname, window.location.search)) {
  // In a transition, React hydrates in small time slices instead of one long
  // main-thread task (Total Blocking Time). The prerendered HTML is already
  // visible, so nothing waits on it.
  void routerReady().then(() => {
    startTransition(() => {
      hydrateRoot(rootElement, app);
    });
  });
} else {
  if (rootElement.hasChildNodes()) {
    // Not hydrating a prerendered page: drop its static head tags, or they
    // would sit alongside the ones React renders for this view.
    document.head.querySelectorAll(PRERENDERED_HEAD_TAGS).forEach((el) => el.remove());
  }
  createRoot(rootElement).render(app);
}
