/**
 * CartMergeService — the client half of server-authoritative cart sync.
 * The server owns the merge logic (re-pricing, de-duping, validation); this
 * module just ships the guest cart up and hands back the validated result.
 */
import { apiFetch, apiJSON } from "@/lib/api";

export interface ServerCartLineInput {
  slug: string;
  qty: number;
  note?: string;
  price?: number;
}

export interface ResolvedCartItem {
  slug: string;
  name: string;
  price: number;
  mrp?: number;
  image: string;
  category: string;
  purity: string;
  qty: number;
  note?: string;
  inStock: boolean;
}

export type CartNotice =
  | { type: "removed"; slug: string; name?: string; message: string }
  | { type: "adjusted"; slug: string; name: string; message: string }
  | { type: "price_changed"; slug: string; name: string; from: number; to: number; message: string }
  | { type: "out_of_stock"; slug: string; name: string; message: string };

export interface ResolvedCart {
  items: ResolvedCartItem[];
  notices: CartNotice[];
}

async function readCart(res: Response): Promise<ResolvedCart> {
  if (!res.ok) throw new Error(`Cart sync failed (${res.status})`);
  const { cart } = (await res.json()) as { cart: ResolvedCart };
  return { items: cart.items ?? [], notices: cart.notices ?? [] };
}

/** Fold the guest cart into the account cart. Returns the merged server truth. */
export async function mergeGuestCart(lines: ServerCartLineInput[]): Promise<ResolvedCart> {
  return readCart(await apiJSON("/api/account/cart/merge", "POST", { items: lines }));
}

/** Pull the account cart (cross-device load). */
export async function pullCart(): Promise<ResolvedCart> {
  return readCart(await apiFetch("/api/account/cart"));
}

/** Push the current cart to the account (ongoing sync). */
export async function pushCart(lines: ServerCartLineInput[]): Promise<ResolvedCart> {
  return readCart(await apiJSON("/api/account/cart", "PUT", { items: lines }));
}
