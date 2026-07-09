export interface Product {
  slug: string;
  name: string;
  price: number;
  /** Original price, for showing a saving. */
  mrp?: number;
  category: string;
  metal: "Gold" | "Silver";
  image: string;
  gallery: string[];
  description: string;
  purity: string;
  weight: string;
  highlights: string[];
  rating: number;
  reviews: number;
  tag?: "Bestseller" | "New" | "Trending";
  trending?: boolean;
  bestseller?: boolean;
  /* ── Dynamic pricing (present on API responses; absent on static fallbacks) ── */
  /** Numeric karat/fineness: 24/22/18/14 for gold, 925 for silver. */
  purityKarat?: 24 | 22 | 18 | 14 | 925;
  /** Net metal weight in grams. */
  netWeight?: number;
  /** Transparent breakdown of how the live price was computed. */
  priceBreakdown?: {
    rate24k: number;
    purityFactor: number;
    metalValue: number;
    making: number;
    wastage: number;
    stoneCost: number;
    subtotal: number;
    gst: number;
    price: number;
  };
}

const COMMON_HIGHLIGHTS = [
  "BIS Hallmarked purity",
  "Hand-crafted in Jaipur",
  "Lifetime exchange",
  "Billed at transparent metal rate",
];

export const categories = [
  { name: "Gold Necklaces", image: "/images/solaris-necklace.jpg" },
  { name: "Earrings", image: "/images/cat-earrings.jpg" },
  { name: "Bangles", image: "/images/bracelet.jpg" },
  { name: "Rings", image: "/images/cat-rings.jpg" },
  { name: "Bridal Collection", image: "/images/hero-limelight.jpg" },
  { name: "Silver Jewellery", image: "/images/vertex-hoops.jpg" },
  { name: "Mangalsutra", image: "/images/cat-necklaces.jpg" },
  { name: "Kids Collection", image: "/images/pearl-earrings.jpg" },
];

export const collections = [
  { name: "Bridal Jewellery", subtitle: "For the big day", image: "/images/hero-limelight.jpg" },
  { name: "Daily Wear", subtitle: "Light & everyday", image: "/images/stack-rings.jpg" },
  { name: "Festive Collection", subtitle: "Celebrate in gold", image: "/images/emerald-pendant.jpg" },
  { name: "New Arrivals", subtitle: "Fresh this week", image: "/images/solaris-necklace.jpg" },
];

export const occasions = [
  { name: "Wedding", image: "/images/hero-limelight.jpg" },
  { name: "Engagement", image: "/images/lumina-ring.jpg" },
  { name: "Anniversary", image: "/images/pearl-earrings.jpg" },
  { name: "Festive", image: "/images/solaris-necklace.jpg" },
];

export const reels = [
  { image: "/images/hero.jpg", caption: "Bridal styling", views: "128K" },
  { image: "/images/hero-limelight.jpg", caption: "Polki close-up", views: "94K" },
  { image: "/images/craft.jpg", caption: "In the atelier", views: "76K" },
  { image: "/images/solaris-necklace.jpg", caption: "Layering gold", views: "212K" },
  { image: "/images/lumina-ring-2.jpg", caption: "Ring reveal", views: "58K" },
  { image: "/images/bracelet.jpg", caption: "Bangle stack", views: "141K" },
];

export const products: Product[] = [
  {
    slug: "solaris-gold-necklace",
    name: "Solaris Layered Necklace",
    price: 84200,
    mrp: 96500,
    category: "Gold Necklaces",
    metal: "Gold",
    image: "/images/solaris-necklace.jpg",
    gallery: ["/images/solaris-necklace.jpg", "/images/cat-necklaces.jpg", "/images/hero-limelight.jpg", "/images/emerald-pendant.jpg"],
    description:
      "A cascading multi-layer necklace in 22k hallmarked gold, hand-woven so every strand catches the light. A statement piece made for weddings and festive nights.",
    purity: "22K (916) Hallmarked Gold",
    weight: "22.4 g (approx.)",
    highlights: COMMON_HIGHLIGHTS,
    rating: 4.8,
    reviews: 214,
    tag: "Bestseller",
    trending: true,
    bestseller: true,
  },
  {
    slug: "lumina-solitaire-ring",
    name: "Lumina Solitaire Ring",
    price: 48000,
    mrp: 52000,
    category: "Rings",
    metal: "Gold",
    image: "/images/lumina-ring.jpg",
    gallery: ["/images/lumina-ring.jpg", "/images/lumina-ring-2.jpg", "/images/lumina-ring-3.jpg", "/images/lumina-ring-4.jpg"],
    description:
      "A singular band of 22k gold, hand-finished over 24 hours to a warm, unbroken lustre. Weight and balance tuned for everyday wear.",
    purity: "22K (916) Hallmarked Gold",
    weight: "6.1 g (approx.)",
    highlights: COMMON_HIGHLIGHTS,
    rating: 4.9,
    reviews: 176,
    tag: "Trending",
    trending: true,
    bestseller: true,
  },
  {
    slug: "vertex-silver-hoops",
    name: "Vertex Silver Hoops",
    price: 6900,
    mrp: 8400,
    category: "Silver Jewellery",
    metal: "Silver",
    image: "/images/vertex-hoops.jpg",
    gallery: ["/images/vertex-hoops.jpg", "/images/cat-earrings.jpg", "/images/pearl-earrings.jpg"],
    description:
      "Architectural hoops with a sculptural profile — a modern icon rendered in polished 925 sterling silver. Light on the ear, easy to wear all day.",
    purity: "925 Sterling Silver",
    weight: "4.2 g (approx.)",
    highlights: COMMON_HIGHLIGHTS,
    rating: 4.7,
    reviews: 98,
    tag: "New",
    trending: true,
  },
  {
    slug: "moonlit-pearl-drops",
    name: "Moonlit Pearl Drops",
    price: 22400,
    category: "Earrings",
    metal: "Gold",
    image: "/images/pearl-earrings.jpg",
    gallery: ["/images/pearl-earrings.jpg", "/images/cat-earrings.jpg", "/images/vertex-hoops.jpg"],
    description:
      "Freshwater pearls threaded through hand-worked gold filigree — a heritage silhouette recast for today. A quiet centrepiece for festive dressing.",
    purity: "22K Gold & Freshwater Pearl",
    weight: "5.8 g (approx.)",
    highlights: COMMON_HIGHLIGHTS,
    rating: 4.8,
    reviews: 132,
    trending: true,
    bestseller: true,
  },
  {
    slug: "aurelia-gold-bangle",
    name: "Aurelia Woven Bangle",
    price: 64000,
    mrp: 71000,
    category: "Bangles",
    metal: "Gold",
    image: "/images/bracelet.jpg",
    gallery: ["/images/bracelet.jpg", "/images/cat-bracelets.jpg", "/images/stack-rings.jpg"],
    description:
      "A continuous woven line of 22k gold, precisely balanced and quietly luminous against the wrist. Slips on easily and pairs with a stack or stands alone.",
    purity: "22K (916) Hallmarked Gold",
    weight: "18.7 g (approx.)",
    highlights: COMMON_HIGHLIGHTS,
    rating: 4.9,
    reviews: 187,
    tag: "Bestseller",
    trending: true,
    bestseller: true,
  },
  {
    slug: "stardust-stack-rings",
    name: "Stardust Stack (Set of 3)",
    price: 39500,
    mrp: 44000,
    category: "Rings",
    metal: "Silver",
    image: "/images/stack-rings.jpg",
    gallery: ["/images/stack-rings.jpg", "/images/lumina-ring.jpg", "/images/cat-rings.jpg", "/images/lumina-ring-4.jpg"],
    description:
      "Three whisper-thin sterling bands designed to be worn in concert, each finished with a fine milgrain edge. Mix, layer and restack to your mood.",
    purity: "925 Sterling Silver",
    weight: "7.5 g (approx., set)",
    highlights: COMMON_HIGHLIGHTS,
    rating: 4.6,
    reviews: 74,
    tag: "Trending",
    trending: true,
    bestseller: true,
  },
  {
    slug: "oracle-gold-pendant",
    name: "Oracle Temple Pendant",
    price: 71000,
    category: "Mangalsutra",
    metal: "Gold",
    image: "/images/emerald-pendant.jpg",
    gallery: ["/images/emerald-pendant.jpg", "/images/solaris-necklace.jpg", "/images/cat-necklaces.jpg"],
    description:
      "A hand-worked gold talisman suspended from a fine chain — a temple-inspired centrepiece with the weight of an heirloom and the ease of daily wear.",
    purity: "22K (916) Hallmarked Gold",
    weight: "12.3 g (approx.)",
    highlights: COMMON_HIGHLIGHTS,
    rating: 4.9,
    reviews: 156,
    tag: "New",
    trending: true,
    bestseller: true,
  },
  {
    slug: "lumina-halo-ring",
    name: "Lumina Halo Ring",
    price: 58000,
    mrp: 63500,
    category: "Rings",
    metal: "Gold",
    image: "/images/lumina-ring-3.jpg",
    gallery: ["/images/lumina-ring-3.jpg", "/images/lumina-ring.jpg", "/images/lumina-ring-2.jpg", "/images/cat-rings.jpg"],
    description:
      "A haloed band in warm 22k gold, its raised centre catching light from every angle. Elegant enough for an engagement, easy enough for every day.",
    purity: "22K (916) Hallmarked Gold",
    weight: "7.9 g (approx.)",
    highlights: COMMON_HIGHLIGHTS,
    rating: 4.8,
    reviews: 121,
    trending: true,
    bestseller: true,
  },
];

export const trendingProducts = products.filter((p) => p.trending);
export const bestSellers = products.filter((p) => p.bestseller);

export const findProduct = (slug: string) => products.find((p) => p.slug === slug);

export const relatedProducts = (slug: string, count = 4) => {
  const current = findProduct(slug);
  if (!current) return products.slice(0, count);
  const sameCategory = products.filter((p) => p.slug !== slug && p.category === current.category);
  const others = products.filter((p) => p.slug !== slug && p.category !== current.category);
  return [...sameCategory, ...others].slice(0, count);
};

/** kebab-case a category name into a URL slug. */
export const categorySlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const categoryBySlug = (slug: string) =>
  categories.find((c) => categorySlug(c.name) === slug);

export const productsByCategory = (name: string) =>
  products.filter((p) => p.category === name);
