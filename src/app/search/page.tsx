import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, SearchX } from "lucide-react";
import { fetchProducts, fetchBestSellers } from "@/lib/api";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductRail } from "@/components/ui/ProductRail";

export const metadata: Metadata = {
  title: "Search",
  // Query result pages shouldn't be indexed.
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  const results = query ? await fetchProducts({ q: query }) : [];
  const recommendations = results.length === 0 ? await fetchBestSellers() : [];

  return (
    <div className="pt-[4.75rem]">
      <section className="border-b border-charcoal/10 bg-white">
        <div className="container-lux py-10 lg:py-12">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-[0.76rem] text-charcoal-muted">
            <Link href="/" className="transition-colors hover:text-burgundy">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-charcoal">Search</span>
          </nav>
          <h1 className="display text-[2.2rem] leading-none text-charcoal sm:text-[2.8rem]">
            {query ? <>Results for “{query}”</> : "Search"}
          </h1>
          {query && (
            <p className="mt-3 text-sm text-charcoal-muted">
              <span className="font-semibold text-charcoal tabular-nums">{results.length}</span>{" "}
              {results.length === 1 ? "piece" : "pieces"} found
            </p>
          )}
        </div>
      </section>

      <section className="container-lux py-10 lg:py-14">
        {results.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {results.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5 py-16 text-center">
            <SearchX className="h-12 w-12 text-gold-deep" />
            <div>
              <h2 className="font-display text-2xl text-charcoal">
                {query ? "No matches found" : "Start typing to search"}
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-pretty text-sm text-charcoal-muted">
                {query
                  ? "We couldn't find a piece for that search. Explore our best sellers below."
                  : "Search by category, metal or the name of a piece."}
              </p>
            </div>
            <Link
              href="/shop"
              className="rounded-full bg-burgundy px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-burgundy-deep"
            >
              Browse all jewellery
            </Link>
          </div>
        )}
      </section>

      {recommendations.length > 0 && (
        <ProductRail products={recommendations} eyebrow="You might like" title="Best sellers" />
      )}
    </div>
  );
}
