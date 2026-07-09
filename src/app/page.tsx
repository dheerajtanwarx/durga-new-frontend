import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { ShopByCategory } from "@/components/home/ShopByCategory";
import { FeaturedCollections } from "@/components/home/FeaturedCollections";
import { TrendingProducts } from "@/components/home/TrendingProducts";
import { ShopByPurity } from "@/components/home/ShopByPurity";
import { BestSellers } from "@/components/home/BestSellers";
import { ShopByOccasion } from "@/components/home/ShopByOccasion";
import { InstagramReels } from "@/components/home/InstagramReels";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import { fetchTrending, fetchBestSellers, fetchBanners } from "@/lib/api";

// Re-render every 5 minutes so admin catalogue edits appear without a redeploy.
export const revalidate = 300;

export default async function HomePage() {
  const [trending, best, banners] = await Promise.all([
    fetchTrending(),
    fetchBestSellers(),
    fetchBanners(),
  ]);

  return (
    <>
      <Hero banners={banners} />
      <Marquee />
      <ShopByCategory />
      <FeaturedCollections />
      <TrendingProducts products={trending} />
      <ShopByPurity />
      <BestSellers products={best} />
      <ShopByOccasion />
      <RecentlyViewed min={2} />
      <InstagramReels />
    </>
  );
}
