import type { MetadataRoute } from "next";
import { fetchProducts } from "@/lib/api";
import { categories, categorySlug } from "@/lib/products";

const SITE_URL = "https://durga-jewellery.example";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE_URL}/category/${categorySlug(c.name)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const products = await fetchProducts();
    productRoutes = products.map((p) => ({
      url: `${SITE_URL}/product/${p.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    }));
  } catch {
    // If the API is unreachable at build/revalidate time, still ship the
    // static + category entries rather than failing the whole sitemap.
  }

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
