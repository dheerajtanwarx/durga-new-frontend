"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/products";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function TrendingProducts({ products }: { products: Product[] }) {
  const railRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  const scrollBy = (dir: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    const amount = Math.min(rail.clientWidth * 0.8, 640);
    rail.scrollBy({ left: dir * amount, behavior: "smooth" });
  };

  return (
    <section className="container-lux py-16 lg:py-20">
      <div className="mb-8 flex items-end justify-between gap-4 lg:mb-10">
        <SectionHeading eyebrow="Loved right now" title="Trending Products" />
        <div className="flex shrink-0 gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              aria-label={dir === -1 ? "Scroll left" : "Scroll right"}
              onClick={() => scrollBy(dir)}
              className="grid h-11 w-11 place-items-center rounded-full border border-charcoal/20 text-charcoal transition-all duration-300 hover:border-burgundy hover:bg-burgundy hover:text-ivory"
            >
              {dir === -1 ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={railRef}
        className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 no-scrollbar sm:mx-0 sm:scroll-px-0 sm:px-0"
      >
        {products.map((product, i) => (
          <div
            key={product.slug}
            className="w-[62vw] shrink-0 snap-start sm:w-[300px] lg:w-[320px]"
          >
            <ProductCard product={product} priority={i < 4} />
          </div>
        ))}
      </div>
    </section>
  );
}
