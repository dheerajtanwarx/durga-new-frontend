import { cn } from "@/lib/utils";

/** Base shimmer block. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-charcoal/8", className)} aria-hidden />;
}

/** A responsive grid of card skeletons for listing pages. */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** A placeholder that matches the ProductCard footprint for loading grids. */
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-charcoal/8 bg-white">
      <div className="aspect-[4/5] animate-pulse bg-charcoal/8" />
      <div className="flex flex-col gap-2 p-4">
        <Skeleton className="h-3 w-14" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="mt-1 h-4 w-1/2" />
      </div>
    </div>
  );
}
