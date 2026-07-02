"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Heart } from "lucide-react";
import type { Product } from "@/lib/products";
import { fetchProductsBySlugsClient } from "@/lib/api";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

/**
 * Read-only view of a wishlist shared via `?items=slug,slug`. Fetches the
 * referenced products and lets the recipient save the whole set to their own
 * wishlist. Falls back gracefully if some slugs no longer exist.
 */
export function SharedWishlist({ slugs }: { slugs: string[] }) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const { add, has } = useWishlist();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    fetchProductsBySlugsClient(slugs).then((p) => {
      if (active) setProducts(p);
    });
    return () => {
      active = false;
    };
  }, [slugs]);

  const saveAll = () => {
    products?.forEach((p) => add(p));
    setSaved(true);
  };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Shared with you</span>
          <h1 className="mt-2 font-display text-3xl text-charcoal sm:text-4xl">A curated wishlist</h1>
          <p className="mt-2 max-w-md text-sm text-charcoal-muted">
            Someone saved these pieces for you to see. Add them to your own wishlist to keep them.
          </p>
        </div>
        {products && products.length > 0 && (
          <button
            type="button"
            onClick={saveAll}
            className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-burgundy-deep"
          >
            {saved ? <Check className="h-4 w-4" /> : <Heart className="h-4 w-4" />}
            {saved ? "Saved to your wishlist" : "Save all to my wishlist"}
          </button>
        )}
      </div>

      {products === null ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: Math.min(4, slugs.length || 4) }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center gap-5 py-20 text-center">
          <h2 className="font-display text-2xl text-charcoal">These pieces are no longer available</h2>
          <Button href="/shop" variant="primary">
            Browse the collection
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {products.map((p) => (
              <div key={p.slug} className="relative">
                <ProductCard product={p} />
                {has(p.slug) && (
                  <span className="absolute left-2 top-2 z-30 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[0.62rem] font-semibold text-burgundy shadow-sm backdrop-blur">
                    <Heart className="h-3 w-3 fill-burgundy" /> Saved
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <Link href="/wishlist" className="text-sm font-medium text-burgundy hover:text-burgundy-deep">
              Go to my wishlist →
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
