/**
 * Branded fallback while a lazily-loaded route chunk downloads. Full viewport
 * height so the footer stays below the fold until the page renders — at 50vh
 * the footer was visible, then pushed down: a 0.3 CLS on every page
 * (docs/launch-audit.md §Performance).
 */
export function RouteFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center" role="status" aria-live="polite">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-gold" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
