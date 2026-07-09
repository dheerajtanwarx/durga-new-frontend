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
import { buildWhatsAppUrl, SITE } from "@/lib/site";
import { formatINR } from "@/lib/utils";
import { quoteCartClient } from "@/lib/api";
import { useSession } from "@/components/auth/SessionProvider";
import {
  mergeGuestCart,
  pullCart,
  pushCart,
  type CartNotice,
  type ResolvedCart,
  type ServerCartLineInput,
} from "@/lib/services/cart-merge";

/** The fields we snapshot into the cart so it never needs to re-fetch a product. */
export type CartProductInput = Pick<
  Product,
  "slug" | "name" | "price" | "image" | "category" | "purity"
>;

interface CartLine extends CartProductInput {
  qty: number;
  /** Optional personalisation note — preserved through guest→account merges. */
  note?: string;
}

export interface CartItem extends CartLine {
  lineTotal: number;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  hydrated: boolean;
  /** Notices from the last server merge/sync (price change, removed item, …). */
  notices: CartNotice[];
  /** Epoch ms when prices were last known fresh (metal rates move over time). */
  pricedAt: number | null;
  /** True when prices are older than the freshness window and should be re-quoted. */
  isStale: boolean;
  addItem: (product: CartProductInput, qty?: number) => void;
  removeItem: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
  /** Replace the whole cart (used to apply the server's merged truth). */
  replaceAll: (lines: CartLine[]) => void;
  /** Re-price against the live metal rate; returns whether any price changed. */
  refreshPrices: () => Promise<{ changed: boolean }>;
  dismissNotices: () => void;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "durga-cart";
const PRICED_AT_KEY = "durga-cart-priced-at";
const MAX_QTY = 9;
/** Prices older than this must be re-quoted before checkout (30 minutes). */
export const CART_STALE_MS = 30 * 60 * 1000;

function sanitizeLines(parsed: unknown): CartLine[] {
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((l) => l && typeof l.slug === "string" && typeof l.price === "number");
}

function toServerLines(lines: CartLine[]): ServerCartLineInput[] {
  return lines.map((l) => ({ slug: l.slug, qty: l.qty, note: l.note, price: l.price }));
}

function fromResolved(cart: ResolvedCart): CartLine[] {
  return cart.items.map((i) => ({
    slug: i.slug,
    name: i.name,
    price: i.price,
    image: i.image,
    category: i.category,
    purity: i.purity,
    qty: i.qty,
    note: i.note,
  }));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [notices, setNotices] = useState<CartNotice[]>([]);
  const [pricedAt, setPricedAt] = useState<number | null>(null);

  const { user, ready } = useSession();

  // Refs to read fresh state inside async flows without stale closures.
  const linesRef = useRef<CartLine[]>(lines);
  linesRef.current = lines;
  const syncedRef = useRef(false); // have we merged/pulled for this authed session?
  const suppressPush = useRef(false); // skip the push triggered by applying server truth
  const pushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load persisted cart once on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setLines(sanitizeLines(JSON.parse(raw)));
      const at = localStorage.getItem(PRICED_AT_KEY);
      if (at) setPricedAt(Number(at) || null);
    } catch {
      /* ignore malformed storage */
    }
    setHydrated(true);
  }, []);

  // Persist on change (after hydration to avoid clobbering).
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (pricedAt) localStorage.setItem(PRICED_AT_KEY, String(pricedAt));
    else localStorage.removeItem(PRICED_AT_KEY);
  }, [pricedAt, hydrated]);

  // Multi-tab sync: adopt another tab's cart when it changes.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || e.newValue == null) return;
      try {
        suppressPush.current = true; // the other tab already pushed
        setLines(sanitizeLines(JSON.parse(e.newValue)));
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Lock body scroll while the drawer is open.
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const applyResolved = useCallback((cart: ResolvedCart) => {
    suppressPush.current = true; // this state change is already the server truth
    setLines(fromResolved(cart));
    setNotices(cart.notices ?? []);
  }, []);

  // ── Auth transition: merge the guest cart into the account (server truth) ──
  useEffect(() => {
    if (!ready || !hydrated) return;

    if (!user) {
      syncedRef.current = false; // logged out → guest mode again
      return;
    }
    if (syncedRef.current) return;
    syncedRef.current = true;

    (async () => {
      try {
        const guest = toServerLines(linesRef.current);
        const cart = guest.length > 0 ? await mergeGuestCart(guest) : await pullCart();
        applyResolved(cart);
      } catch {
        // Network failure during merge — let it retry on the next change/nav.
        syncedRef.current = false;
      }
    })();
  }, [ready, user, hydrated, applyResolved]);

  // ── Ongoing sync: push local changes up once we're merged & authed ──
  useEffect(() => {
    if (!ready || !user || !syncedRef.current) return;
    if (suppressPush.current) {
      suppressPush.current = false;
      return;
    }
    if (pushTimer.current) clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(() => {
      pushCart(toServerLines(linesRef.current)).catch(() => {
        /* transient — next change retries */
      });
    }, 600);
    return () => {
      if (pushTimer.current) clearTimeout(pushTimer.current);
    };
  }, [lines, ready, user]);

  const items = useMemo<CartItem[]>(
    () => lines.map((line) => ({ ...line, lineTotal: line.price * line.qty })),
    [lines],
  );

  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);

  const addItem = useCallback((product: CartProductInput, qty = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.slug === product.slug);
      if (existing) {
        return prev.map((l) =>
          l.slug === product.slug ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l,
        );
      }
      const { slug, name, price, image, category, purity } = product;
      return [...prev, { slug, name, price, image, category, purity, qty: Math.min(MAX_QTY, qty) }];
    });
    // The price just came from a live product view — mark the cart fresh.
    setPricedAt(Date.now());
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((slug: string) => {
    setLines((prev) => prev.filter((l) => l.slug !== slug));
  }, []);

  const setQty = useCallback((slug: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => l.slug !== slug)
        : prev.map((l) => (l.slug === slug ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
    );
  }, []);

  const clear = useCallback(() => {
    setLines([]);
    setPricedAt(null);
  }, []);
  const replaceAll = useCallback((next: CartLine[]) => setLines(next), []);

  /**
   * Re-price the cart at the current metal rate. Used before checkout when the
   * cart is stale so nobody pays from an out-of-date rate. Updates any line
   * whose price moved and surfaces a `price_changed` notice for it.
   */
  const refreshPrices = useCallback(async (): Promise<{ changed: boolean }> => {
    const current = linesRef.current;
    if (current.length === 0) {
      setPricedAt(Date.now());
      return { changed: false };
    }
    const quote = await quoteCartClient(current.map((l) => ({ slug: l.slug, qty: l.qty })));
    if (!quote) return { changed: false }; // network hiccup — leave the cart as-is

    const priceBySlug = new Map(quote.items.map((i) => [i.slug, i.unitPrice]));
    const changeNotices: CartNotice[] = [];
    const next = current.map((l) => {
      const fresh = priceBySlug.get(l.slug);
      if (fresh != null && fresh !== l.price) {
        changeNotices.push({
          type: "price_changed",
          slug: l.slug,
          name: l.name,
          from: l.price,
          to: fresh,
          message: `The price of ${l.name} changed.`,
        });
        return { ...l, price: fresh };
      }
      return l;
    });

    if (changeNotices.length > 0) {
      setLines(next);
      setNotices((prev) => [...prev, ...changeNotices]);
    }
    setPricedAt(Date.now());
    return { changed: changeNotices.length > 0 };
  }, []);

  const dismissNotices = useCallback(() => setNotices([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const isStale = pricedAt == null ? items.length > 0 : Date.now() - pricedAt > CART_STALE_MS;

  const value: CartContextValue = {
    items,
    count,
    subtotal,
    isOpen,
    hydrated,
    notices,
    pricedAt,
    isStale,
    addItem,
    removeItem,
    setQty,
    clear,
    replaceAll,
    refreshPrices,
    dismissNotices,
    openCart,
    closeCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}

/** Build a WhatsApp click-to-chat URL for an entire cart. */
export function cartWhatsAppUrl(items: CartItem[], subtotal: number) {
  const totalQty = items.reduce((n, i) => n + i.qty, 0);
  const message = [
    `Hello ${SITE.name}! 🙏`,
    "",
    `I'd like to order ${totalQty} item${totalQty === 1 ? "" : "s"}:`,
    "",
    ...items.map((i) => `• ${i.name} × ${i.qty} — ${formatINR(i.lineTotal)}`),
    "",
    `Subtotal: ${formatINR(subtotal)}`,
    "",
    "Please confirm availability and share payment & delivery details.",
  ].join("\n");
  return buildWhatsAppUrl(message);
}
