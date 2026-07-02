"use client";

import { useCallback, useEffect, useState } from "react";
import type { Product } from "@/lib/products";

/**
 * "Recently viewed" history, persisted in localStorage. Stores a small,
 * capped list of product snapshots (most-recent first) so the storefront can
 * surface them on the homepage, PDP and cart without a round-trip.
 */
const STORAGE_KEY = "durga-recently-viewed";
const MAX = 12;

function read(): Product[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((p) => p && typeof p.slug === "string") : [];
  } catch {
    return [];
  }
}

export function useRecentlyViewed() {
  const [items, setItems] = useState<Product[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(read());
    setHydrated(true);
  }, []);

  const record = useCallback((product: Product) => {
    setItems(() => {
      const current = read();
      const next = [product, ...current.filter((p) => p.slug !== product.slug)].slice(0, MAX);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore quota errors */
      }
      return next;
    });
  }, []);

  return { items, hydrated, record };
}
