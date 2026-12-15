// @vitest-environment node
/**
 * Guards the build-time prerender (ADR-014): every prerendered route must
 * render in Node — no browser globals at import or render time — and emit its
 * <Seo> head tags plus the page's real content. Data regions must render
 * their loading state, which is what the browser's first (hydrating) render
 * produces.
 */
import { describe, expect, it } from 'vitest';

import { canHydrate } from '@/app/prerenderRoutes';
import { PRERENDER_ROUTES, render } from '@/entry-server';

describe('prerender (entry-server)', () => {
  it.each(PRERENDER_ROUTES)('renders %s with head tags and the page content', async (path) => {
    const html = await render(path);
    expect(html.startsWith('<')).toBe(true);
    expect(html).toMatch(/<title>[^<]*K Pearl Agency[^<]*<\/title>/);
    expect(html).toContain(
      `<link rel="canonical" href="https://k-pearl-agency.vercel.app${path === '/' ? '/' : path}"/>`,
    );
    expect(html).toMatch(/<h1[^>]*>/);
    // Not the route-chunk spinner: the lazy page itself was rendered.
    expect(html).not.toContain('min-h-dvh items-center justify-center');
  });

  it('renders data regions in their loading state', async () => {
    const contact = await render('/contact');
    expect(contact).toContain('Loading contact details…');
    const properties = await render('/properties');
    expect(properties).toContain('animate-pulse');
  });
});

describe('canHydrate', () => {
  it('hydrates only prerendered paths without a query string', () => {
    expect(canHydrate('/about', '')).toBe(true);
    expect(canHydrate('/', '')).toBe(true);
    expect(canHydrate('/properties', '?listingType=rent')).toBe(false);
    expect(canHydrate('/properties/some-slug', '')).toBe(false);
    expect(canHydrate('/staff', '')).toBe(false);
  });
});
