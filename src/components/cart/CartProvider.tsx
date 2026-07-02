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
  addItem: (product: CartProductInput, qty?: number) => void;
  removeItem: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
  /** Replace the whole cart (used to apply the server's merged truth). */
  replaceAll: (lines: CartLine[]) => void;
  dismissNotices: () => void;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "durga-cart";
const MAX_QTY = 9;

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

  const clear = useCallback(() => setLines([]), []);
  const replaceAll = useCallback((next: CartLine[]) => setLines(next), []);
  const dismissNotices = useCallback(() => setNotices([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const value: CartContextValue = {
    items,
    count,
    subtotal,
    isOpen,
    hydrated,
    notices,
    addItem,
    removeItem,
    setQty,
    clear,
    replaceAll,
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
