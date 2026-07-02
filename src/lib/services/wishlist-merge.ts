/**
 * WishlistMergeService — client half of server-authoritative wishlist sync.
 * De-duping + validation happen on the server; this ships slugs and returns
 * the resolved product list.
 */
import { apiFetch, apiJSON } from "@/lib/api";
import type { Product } from "@/lib/products";

export interface ResolvedWishlist {
  items: Product[];
  removed: string[];
}

async function readWishlist(res: Response): Promise<ResolvedWishlist> {
  if (!res.ok) throw new Error(`Wishlist sync failed (${res.status})`);
  const { wishlist } = (await res.json()) as { wishlist: ResolvedWishlist };
  return { items: wishlist.items ?? [], removed: wishlist.removed ?? [] };
}

export async function mergeGuestWishlist(slugs: string[]): Promise<ResolvedWishlist> {
  return readWishlist(await apiJSON("/api/account/wishlist/merge", "POST", { slugs }));
}

export async function pullWishlist(): Promise<ResolvedWishlist> {
  return readWishlist(await apiFetch("/api/account/wishlist"));
}

export async function pushWishlist(slugs: string[]): Promise<ResolvedWishlist> {
  return readWishlist(await apiJSON("/api/account/wishlist", "PUT", { slugs }));
}
