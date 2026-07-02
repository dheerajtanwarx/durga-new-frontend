"use client";

import { useEffect } from "react";
import type { Product } from "@/lib/products";
import { useRecentlyViewed } from "@/lib/recently-viewed";

/**
 * Fire-and-forget recorder rendered on the product page. Writes the product
 * into the recently-viewed history on mount; renders nothing.
 */
export function RecordRecentlyViewed({ product }: { product: Product }) {
  const { record } = useRecentlyViewed();
  useEffect(() => {
    record(product);
  }, [product, record]);
  return null;
}
