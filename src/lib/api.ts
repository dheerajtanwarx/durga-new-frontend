import type { Product } from "@/lib/products";
import type { Review, ReviewSummary } from "@/lib/types";

/** Base URL of the standalone Express API. */
export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/* ── CSRF token (double-submit) ────────────────────────────────
 * State-changing requests must echo the API's CSRF cookie value in an
 * X-CSRF-Token header. The httpOnly cookie itself isn't readable from JS (and
 * lives on the API's domain), so we fetch the token value from GET /api/csrf and
 * cache it in memory. Works even when the API is on a different domain.
 */
let csrfToken: string | null = null;
const SAFE_METHOD = /^(GET|HEAD|OPTIONS)$/i;

async function fetchCsrfToken(): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE}/api/csrf`, { credentials: "include" });
    if (!res.ok) return null;
    const { csrfToken: token } = (await res.json()) as { csrfToken?: string };
    return token ?? null;
  } catch {
    return null;
  }
}

/* ── Client-side helper ───────────────────────────────────────
 * Prefixes the API base and always sends cookies so the API can read the
 * session. Attaches the CSRF header on state-changing requests, refreshing the
 * token and retrying once if the server reports it stale.
 */
export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const method = (init?.method ?? "GET").toUpperCase();
  const headers = new Headers(init?.headers);

  if (!SAFE_METHOD.test(method)) {
    if (!csrfToken) csrfToken = await fetchCsrfToken();
    if (csrfToken) headers.set("X-CSRF-Token", csrfToken);
  }

  const res = await fetch(`${API_BASE}${path}`, { credentials: "include", ...init, headers });

  // Stale/missing CSRF token → refresh once and retry the (rejected) mutation.
  if (res.status === 403 && !SAFE_METHOD.test(method)) {
    const refreshed = await fetchCsrfToken();
    if (refreshed && refreshed !== csrfToken) {
      csrfToken = refreshed;
      const retryHeaders = new Headers(init?.headers);
      retryHeaders.set("X-CSRF-Token", refreshed);
      return fetch(`${API_BASE}${path}`, { credentials: "include", ...init, headers: retryHeaders });
    }
  }
  return res;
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
    // Guard against a 200 response whose body is missing the `products` key.
    return products ?? [];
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
  try {
    const { products } = await getJSON<{ products: Product[] }>(`/api/products/${slug}/related`);
    return products ?? [];
  } catch {
    // Related items are supplementary — a transient failure must not crash the page.
    return [];
  }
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
  // Targeted, indexed lookup — no longer downloads the whole catalogue to filter.
  const qs = new URLSearchParams({ slugs: slugs.slice(0, 100).join(",") });
  const res = await apiFetch(`/api/products?${qs}`);
  if (!res.ok) return [];
  const { products } = (await res.json()) as { products: Product[] };
  return products; // server already preserves the requested slug order
}

/* ── Live re-pricing (stale-cart guard before checkout) ───────────── */

export interface CartQuote {
  items: { slug: string; unitPrice: number; qty: number; lineTotal: number }[];
  subtotal: number;
  quotedAt: string;
}

/**
 * Re-price a cart against the CURRENT metal rate. Called before checkout when
 * the local cart is stale (>30 min) so a shopper never pays from an old rate.
 */
export async function quoteCartClient(items: { slug: string; qty: number }[]): Promise<CartQuote | null> {
  if (items.length === 0) return { items: [], subtotal: 0, quotedAt: new Date().toISOString() };
  const res = await apiJSON("/api/products/quote", "POST", { items });
  if (!res.ok) return null;
  return (await res.json()) as CartQuote;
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
