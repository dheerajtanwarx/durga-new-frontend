import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, BadgeIndianRupee, ChevronRight, RefreshCw, Star, Truck } from "lucide-react";
import { fetchProduct, fetchRelated, fetchReviews } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { MobileOrderBar } from "@/components/product/MobileOrderBar";
import { RecordRecentlyViewed } from "@/components/product/RecordRecentlyViewed";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import { ProductReviews } from "@/components/product/ProductReviews";
import { ShareButton } from "@/components/product/ShareButton";
import { DeliveryEstimate } from "@/components/product/DeliveryEstimate";
import { JsonLd } from "@/components/seo/JsonLd";
import { categorySlug } from "@/lib/products";
import { Reveal } from "@/components/ui/Reveal";

const SITE_URL = "https://durga-jewellery.example";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/product/${slug}` },
    openGraph: {
      type: "website",
      title: `${product.name} · Durga Jewellery`,
      description: product.description,
      images: [product.image],
    },
  };
}

const assurances = [
  { icon: BadgeCheck, label: "BIS Hallmarked" },
  { icon: RefreshCw, label: "Lifetime Exchange" },
  { icon: Truck, label: "Free Insured Shipping" },
  { icon: BadgeIndianRupee, label: "Cash on Delivery" },
];

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await fetchProduct(slug);
  if (!product) notFound();

  const [related, reviewData] = await Promise.all([fetchRelated(slug), fetchReviews(slug)]);
  const discount = product.mrp
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  const specs = [
    { label: "Purity", value: product.purity },
    { label: "Approx. Weight", value: product.weight },
    { label: "Metal", value: product.metal },
    { label: "Category", value: product.category },
  ];

  // Use real customer reviews for the aggregate rating when present, otherwise
  // fall back to the product's editorial rating so the rich result is valid.
  const ratingValue = reviewData.summary.count > 0 ? reviewData.summary.average : product.rating;
  const ratingCount = reviewData.summary.count > 0 ? reviewData.summary.count : product.reviews;

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.gallery?.length ? product.gallery : [product.image],
    category: product.category,
    brand: { "@type": "Brand", name: "Durga Jewellery" },
    material: product.metal,
    ...(ratingCount > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: String(ratingValue),
        reviewCount: String(ratingCount),
      },
    }),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: String(product.price),
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/product/${slug}`,
    },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
      {
        "@type": "ListItem",
        position: 3,
        name: product.category,
        item: `${SITE_URL}/category/${categorySlug(product.category)}`,
      },
      { "@type": "ListItem", position: 4, name: product.name, item: `${SITE_URL}/product/${slug}` },
    ],
  };

  return (
    <div className="pt-[4.75rem] pb-16 lg:pb-0">
      <JsonLd data={productLd} />
      <JsonLd data={breadcrumbLd} />
      {/* Breadcrumb */}
      <div className="border-b border-charcoal/10 bg-white">
        <nav
          aria-label="Breadcrumb"
          className="container-lux flex items-center gap-1.5 py-4 text-[0.78rem] text-charcoal-muted"
        >
          <Link href="/" className="transition-colors hover:text-burgundy">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href={`/category/${categorySlug(product.category)}`} className="transition-colors hover:text-burgundy">
            {product.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate text-charcoal">{product.name}</span>
        </nav>
      </div>

      {/* Main */}
      <section className="container-lux grid grid-cols-1 gap-10 py-8 lg:grid-cols-2 lg:gap-14 lg:py-14">
        <Reveal y={20}>
          <ProductGallery images={product.gallery} alt={product.name} />
        </Reveal>

        <Reveal y={20} delay={0.1} className="flex flex-col">
          {/* Header */}
          <div className="flex items-center gap-2">
            <span className="eyebrow">{product.category}</span>
            {product.tag && <Badge tone={product.tag === "New" ? "gold" : "burgundy"}>{product.tag}</Badge>}
          </div>

          <h1 className="mt-3 display text-[2.2rem] leading-tight text-charcoal sm:text-[2.7rem]">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-1 text-[0.78rem] font-semibold text-gold-deep">
              <Star className="h-3.5 w-3.5 fill-gold-deep text-gold-deep" />
              {ratingValue}
            </span>
            <a href="#reviews" className="text-[0.8rem] text-charcoal-muted underline-offset-2 hover:text-burgundy hover:underline">
              {ratingCount} reviews
            </a>
            <span className="ml-auto">
              <ShareButton title={product.name} />
            </span>
          </div>

          {/* Price */}
          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-4xl text-charcoal">{formatINR(product.price)}</span>
            {product.mrp && (
              <span className="font-sans text-lg text-charcoal-muted line-through">
                {formatINR(product.mrp)}
              </span>
            )}
            {discount > 0 && (
              <span className="rounded-full bg-burgundy/10 px-2.5 py-1 text-[0.76rem] font-semibold text-burgundy">
                {discount}% off
              </span>
            )}
          </div>
          <p className="mt-1 text-[0.78rem] text-charcoal-muted">Inclusive of all taxes</p>

          <p className="mt-6 max-w-lg text-pretty leading-relaxed text-charcoal-soft">
            {product.description}
          </p>

          {/* Specs */}
          <dl className="mt-7 grid grid-cols-2 gap-3">
            {specs.map((s) => (
              <div key={s.label} className="rounded-xl border border-charcoal/10 bg-white p-4">
                <dt className="text-[0.68rem] uppercase tracking-[0.12em] text-charcoal-muted">{s.label}</dt>
                <dd className="mt-1 font-sans text-sm font-medium text-charcoal">{s.value}</dd>
              </div>
            ))}
          </dl>

          {/* Purchase + WhatsApp */}
          <div id="buy-box" className="mt-8 border-t border-charcoal/10 pt-8">
            <ProductPurchase product={product} />
          </div>

          {/* Delivery & availability */}
          <div className="mt-6">
            <DeliveryEstimate />
          </div>

          {/* Assurances */}
          <ul className="mt-8 grid grid-cols-2 gap-4 border-t border-charcoal/10 pt-8 sm:grid-cols-4">
            {assurances.map(({ icon: Icon, label }) => (
              <li key={label} className="flex flex-col items-center gap-2 text-center">
                <Icon className="h-5 w-5 text-gold-deep" />
                <span className="text-[0.68rem] font-medium uppercase tracking-[0.08em] text-charcoal-soft">
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* Highlights */}
      <section className="bg-white py-12">
        <div className="container-lux">
          <h2 className="mb-6 font-display text-2xl text-charcoal">Why you'll love it</h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {product.highlights.map((h) => (
              <li key={h} className="flex items-start gap-3 rounded-xl bg-ivory-50 p-4">
                <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" />
                <span className="text-sm text-charcoal-soft">{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Customer reviews */}
      <ProductReviews slug={slug} initial={reviewData} />

      {/* Related */}
      <section className="container-lux py-14 lg:py-20">
        <div className="ornament mb-3" />
        <h2 className="mb-10 text-center font-display text-3xl text-charcoal">You may also like</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {related.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {/* Recently viewed — excludes the current product. */}
      <RecentlyViewed excludeSlug={product.slug} min={2} />

      {/* Records this product into the client-side recently-viewed history. */}
      <RecordRecentlyViewed product={product} />

      <MobileOrderBar product={product} />
    </div>
  );
}
