import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { categories, categoryBySlug, categorySlug } from "@/lib/products";
import { fetchProducts } from "@/lib/api";
import { ShopListing } from "@/components/shop/ShopListing";

export const revalidate = 300;

export function generateStaticParams() {
  return categories.map((c) => ({ slug: categorySlug(c.name) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: `${category.name}`,
    description: `Shop hand-crafted ${category.name.toLowerCase()} in hallmarked gold & silver from Durga Jewellery.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = categoryBySlug(slug);
  if (!category) notFound();

  const products = await fetchProducts();
  const count = products.filter((p) => p.category === category.name).length;

  return (
    <div className="pt-[4.75rem]">
      {/* Category banner */}
      <section className="relative h-[38vh] min-h-[260px] w-full overflow-hidden">
        <Image
          src={category.image}
          alt={category.name}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-burgundy-deep/85 via-burgundy-deep/45 to-burgundy-deep/25" />
        <div className="container-lux relative z-10 flex h-full flex-col justify-end pb-8">
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-[0.76rem] text-ivory/70">
            <Link href="/" className="transition-colors hover:text-gold-light">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/shop" className="transition-colors hover:text-gold-light">
              Shop
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-ivory">{category.name}</span>
          </nav>
          <span className="eyebrow text-gold-light">The Collection</span>
          <h1 className="mt-2 display text-[2.4rem] leading-none text-ivory sm:text-[3.2rem]">
            {category.name}
          </h1>
          <p className="mt-2 font-sans text-sm text-ivory/70">
            {count > 0 ? `${count} piece${count === 1 ? "" : "s"} · hand-crafted & hallmarked` : "New designs arriving soon"}
          </p>
        </div>
      </section>

      {/* Listing */}
      <section className="container-lux py-10 lg:py-14">
        <ShopListing products={products} initialCategory={category.name} />
      </section>
    </div>
  );
}
