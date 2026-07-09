/**
 * Default route-level loading fallback (Suspense boundary). Individual pages can
 * still supply richer skeletons; this covers navigations that don't.
 */
export default function Loading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center" role="status" aria-label="Loading">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-gold/30 border-t-burgundy" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
