"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/lib/products";
import { useSession } from "@/components/auth/SessionProvider";
import { mergeGuestWishlist, pullWishlist, pushWishlist } from "@/lib/services/wishlist-merge";

/**
 * A persistent, guest-friendly wishlist. Snapshots products into localStorage
 * so the /wishlist page renders instantly and works signed-out. Once a customer
 * signs in it merges with (and then syncs to) their account, so it follows them
 * across devices. The server is the source of truth while authenticated.
 */
interface WishlistContextValue {
  items: Product[];
  count: number;
  hydrated: boolean;
  has: (slug: string) => boolean;
  toggle: (product: Product) => void;
  add: (product: Product) => void;
  remove: (slug: string) => void;
  clear: () => void;
  replaceAll: (items: Product[]) => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);
const STORAGE_KEY = "durga-wishlist";

function sanitize(parsed: unknown): Product[] {
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((p) => p && typeof p.slug === "string" && typeof p.price === "number");
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Product[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const { user, ready } = useSession();
  const itemsRef = useRef<Product[]>(items);
  itemsRef.current = items;
  const syncedRef = useRef(false);
  const suppressPush = useRef(false);
  const pushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load once on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(sanitize(JSON.parse(raw)));
    } catch {
      /* ignore malformed storage */
    }
    setHydrated(true);
  }, []);

  // Persist after hydration.
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  // Multi-tab sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || e.newValue == null) return;
      try {
        suppressPush.current = true;
        setItems(sanitize(JSON.parse(e.newValue)));
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const applyResolved = useCallback((next: Product[]) => {
    suppressPush.current = true;
    setItems(next);
  }, []);

  // Auth transition → merge the guest wishlist into the account.
  useEffect(() => {
    if (!ready || !hydrated) return;
    if (!user) {
      syncedRef.current = false;
      return;
    }
    if (syncedRef.current) return;
    syncedRef.current = true;

    (async () => {
      try {
        const slugs = itemsRef.current.map((p) => p.slug);
        const wl = slugs.length > 0 ? await mergeGuestWishlist(slugs) : await pullWishlist();
        applyResolved(wl.items);
      } catch {
        syncedRef.current = false;
      }
    })();
  }, [ready, user, hydrated, applyResolved]);

  // Ongoing sync → push slug list once merged & authed.
  useEffect(() => {
    if (!ready || !user || !syncedRef.current) return;
    if (suppressPush.current) {
      suppressPush.current = false;
      return;
    }
    if (pushTimer.current) clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(() => {
      pushWishlist(itemsRef.current.map((p) => p.slug)).catch(() => {});
    }, 600);
    return () => {
      if (pushTimer.current) clearTimeout(pushTimer.current);
    };
  }, [items, ready, user]);

  const has = useCallback((slug: string) => items.some((p) => p.slug === slug), [items]);

  const add = useCallback((product: Product) => {
    setItems((prev) => (prev.some((p) => p.slug === product.slug) ? prev : [product, ...prev]));
  }, []);

  const remove = useCallback((slug: string) => {
    setItems((prev) => prev.filter((p) => p.slug !== slug));
  }, []);

  const toggle = useCallback((product: Product) => {
    setItems((prev) =>
      prev.some((p) => p.slug === product.slug)
        ? prev.filter((p) => p.slug !== product.slug)
        : [product, ...prev],
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const replaceAll = useCallback((next: Product[]) => setItems(next), []);

  const value = useMemo<WishlistContextValue>(
    () => ({ items, count: items.length, hydrated, has, toggle, add, remove, clear, replaceAll }),
    [items, hydrated, has, toggle, add, remove, clear, replaceAll],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a WishlistProvider");
  return ctx;
}
