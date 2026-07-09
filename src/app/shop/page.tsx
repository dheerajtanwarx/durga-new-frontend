import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { fetchProducts } from "@/lib/api";
import { ShopListing } from "@/components/shop/ShopListing";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Shop All Jewellery",
  description:
    "Browse the full Durga Jewellery collection — hand-crafted gold & silver rings, necklaces, earrings, bangles and more. BIS-hallmarked, transparently priced.",
  alternates: { canonical: "/shop" },
};

const PURITIES = [24, 22, 18, 14, 925] as const;
type Purity = (typeof PURITIES)[number];
const parsePurity = (raw?: string): Purity | undefined =>
  PURITIES.find((p) => p === Number(raw));

async function ShopProducts({ initialPurity }: { initialPurity?: Purity }) {
  const products = await fetchProducts();
  return <ShopListing products={products} initialPurity={initialPurity} />;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ purity?: string }>;
}) {
  const { purity } = await searchParams;
  const initialPurity = parsePurity(purity);
  return (
    <div className="pt-[4.75rem]">
      {/* Header */}
      <section className="border-b border-charcoal/10 bg-white">
        <div className="container-lux py-10 lg:py-14">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-[0.76rem] text-charcoal-muted">
            <Link href="/" className="transition-colors hover:text-burgundy">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-charcoal">Shop</span>
          </nav>
          <span className="eyebrow">The House of Durga</span>
          <h1 className="mt-2 display text-[2.6rem] leading-none text-charcoal sm:text-[3.4rem]">
            All Jewellery
          </h1>
          <p className="mt-3 max-w-md text-pretty text-charcoal-muted">
            Hand-crafted gold & silver, made in Jaipur — filter by category and find your piece.
          </p>
        </div>
      </section>

      {/* Listing */}
      <section className="container-lux py-10 lg:py-14">
        <Suspense fallback={<ProductGridSkeleton />}>
          <ShopProducts initialPurity={initialPurity} />
        </Suspense>
      </section>
    </div>
  );
}
