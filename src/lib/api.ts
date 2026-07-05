import type { Product } from "@/lib/products";
import type { Review, ReviewSummary } from "@/lib/types";

/** Base URL of the standalone Express API. */
export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/* ── Client-side helper ───────────────────────────────────────
 * Prefixes the API base and always sends cookies so the API can read the
 * session. Callers set their own headers/body.
 */
export function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${API_BASE}${path}`, { credentials: "include", ...init });
}

/** Convenience for JSON requests (sets Content-Type + credentials). */
export function apiJSON(path: string, method: string, body?: unknown): Promise<Response> {
  return apiFetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/* ── Server-side product fetchers (used by RSC pages) ─────────
 * Cached with ISR so the storefront doesn't hit the API on every request.
 */
async function getJSON<T>(path: string, revalidate = 300): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { next: { revalidate } });
  if (!res.ok) throw new Error(`API request failed (${res.status}): ${path}`);
  return res.json() as Promise<T>;
}

export async function fetchProducts(params: Record<string, string> = {}): Promise<Product[]> {
  const qs = Object.keys(params).length ? `?${new URLSearchParams(params)}` : "";
  try {
    const { products } = await getJSON<{ products: Product[] }>(`/api/products${qs}`);
    return products;
  } catch {
    // Never let a build-time / transient API failure break prerendering.
    // Empty degrades gracefully and ISR refills on the next revalidation.
    return [];
  }
}

export async function fetchProduct(slug: string): Promise<Product | null> {
  const res = await fetch(`${API_BASE}/api/products/${slug}`, { next: { revalidate: 300 } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API request failed (${res.status}): /api/products/${slug}`);
  const { product } = (await res.json()) as { product: Product };
  return product;
}

export async function fetchRelated(slug: string): Promise<Product[]> {
  const { products } = await getJSON<{ products: Product[] }>(`/api/products/${slug}/related`);
  return products;
}

export const fetchTrending = () => fetchProducts({ trending: "true" });
export const fetchBestSellers = () => fetchProducts({ bestseller: "true" });

/* ── Client-side product fetchers (search overlay, shared wishlist) ──── */

/** Full-text-ish search against the catalogue (name/category/description). */
export async function searchProductsClient(query: string, limit = 8): Promise<Product[]> {
  const qs = new URLSearchParams({ q: query, limit: String(limit) });
  const res = await apiFetch(`/api/products?${qs}`);
  if (!res.ok) return [];
  const { products } = (await res.json()) as { products: Product[] };
  return products;
}

/** Resolve a set of slugs to full products (used by a shared wishlist link). */
export async function fetchProductsBySlugsClient(slugs: string[]): Promise<Product[]> {
  if (slugs.length === 0) return [];
  const res = await apiFetch(`/api/products`);
  if (!res.ok) return [];
  const { products } = (await res.json()) as { products: Product[] };
  const wanted = new Set(slugs);
  // Preserve the order the slugs were shared in.
  const bySlug = new Map(products.filter((p) => wanted.has(p.slug)).map((p) => [p.slug, p]));
  return slugs.map((s) => bySlug.get(s)).filter((p): p is Product => Boolean(p));
}

/* ── Reviews ──────────────────────────────────────────────────────── */

export interface ReviewsResponse {
  reviews: Review[];
  summary: ReviewSummary;
}

/** Server-side review fetch for the product page (ISR-cached briefly). */
export async function fetchReviews(slug: string): Promise<ReviewsResponse> {
  try {
    return await getJSON<ReviewsResponse>(`/api/products/${slug}/reviews`, 60);
  } catch {
    return { reviews: [], summary: { count: 0, average: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } } };
  }
}

/** Client-side review fetch (after a customer submits their own). */
export async function fetchReviewsClient(slug: string): Promise<ReviewsResponse> {
  const res = await apiFetch(`/api/products/${slug}/reviews`);
  if (!res.ok) throw new Error("Could not load reviews");
  return (await res.json()) as ReviewsResponse;
}

/** Homepage hero banner managed from the admin Marketing module. */
export interface Banner {
  id: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  image: string;
  ctaLabel: string | null;
  ctaHref: string | null;
}

export async function fetchBanners(): Promise<Banner[]> {
  try {
    const { banners } = await getJSON<{ banners: Banner[] }>("/api/banners");
    return banners;
  } catch {
    // Banners are optional chrome — never let a fetch failure break the homepage.
    return [];
  }
}
