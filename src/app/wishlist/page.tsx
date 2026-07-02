import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { WishlistView } from "@/components/wishlist/WishlistView";
import { SharedWishlist } from "@/components/wishlist/SharedWishlist";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Your saved gold & silver pieces from Durga Jewellery — move them to your bag or share your list.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/wishlist" },
};

export default async function WishlistPage({
  searchParams,
}: {
  searchParams: Promise<{ items?: string }>;
}) {
  const { items } = await searchParams;
  const sharedSlugs = items
    ? items.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 30)
    : [];

  return (
    <div className="pt-[4.75rem]">
      <section className="container-lux py-10 lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-[0.76rem] text-charcoal-muted">
          <Link href="/" className="transition-colors hover:text-burgundy">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-charcoal">Wishlist</span>
        </nav>

        {sharedSlugs.length > 0 ? <SharedWishlist slugs={sharedSlugs} /> : <WishlistView />}
      </section>
    </div>
  );
}
