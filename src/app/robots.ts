import type { MetadataRoute } from "next";

const SITE_URL = "https://durga-jewellery.example";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Keep private / transactional & admin routes out of the index.
      disallow: ["/admin", "/account", "/checkout", "/cart", "/wishlist", "/search"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
