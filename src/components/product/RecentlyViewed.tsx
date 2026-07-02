"use client";

import { useRecentlyViewed } from "@/lib/recently-viewed";
import { ProductRail } from "@/components/ui/ProductRail";

/**
 * Renders the recently-viewed rail. `excludeSlug` drops the product currently
 * being viewed (so it doesn't appear in its own "recently viewed" list). Shows
 * nothing until hydrated or when there's nothing to show, so it never causes
 * layout shift on an empty history.
 */
export function RecentlyViewed({
  excludeSlug,
  eyebrow = "Pick up where you left off",
  title = "Recently viewed",
  min = 1,
}: {
  excludeSlug?: string;
  eyebrow?: string;
  title?: string;
  /** Only render once at least this many items exist. */
  min?: number;
}) {
  const { items, hydrated } = useRecentlyViewed();
  if (!hydrated) return null;

  const list = excludeSlug ? items.filter((p) => p.slug !== excludeSlug) : items;
  if (list.length < min) return null;

  return (
    <section className="container-lux py-14 lg:py-16">
      <ProductRail products={list} eyebrow={eyebrow} title={title} bare />
    </section>
  );
}
