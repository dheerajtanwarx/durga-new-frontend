"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import type { Product } from "@/lib/products";
import { formatINR, cn } from "@/lib/utils";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { QuickView } from "@/components/product/QuickView";
import { Badge } from "./Badge";

interface ProductCardProps {
  product: Product;
  className?: string;
  priority?: boolean;
}

export function ProductCard({ product, className, priority = false }: ProductCardProps) {
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const liked = has(product.slug);
  const [quickOpen, setQuickOpen] = useState(false);
  const discount = product.mrp
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  return (
    <motion.article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-charcoal/8 bg-white shadow-sm transition-shadow duration-500 hover:shadow-card",
        className,
      )}
      whileHover="hover"
      initial="rest"
      animate="rest"
    >
      {/* Stretched link — makes the whole card navigate; action buttons sit above it. */}
      <Link
        href={`/product/${product.slug}`}
        aria-label={product.name}
        className="absolute inset-0 z-10"
      />

      <div className="relative aspect-[4/5] overflow-hidden bg-ivory-200">
        <motion.div
          variants={{ rest: { scale: 1 }, hover: { scale: 1.07 } }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 60vw, (max-width: 1024px) 33vw, 22vw"
            className="object-cover"
          />
        </motion.div>

        {/* Tags */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.tag && <Badge tone={product.tag === "New" ? "gold" : "burgundy"}>{product.tag}</Badge>}
          {discount > 0 && <Badge tone="ivory">{discount}% off</Badge>}
        </div>

        {/* Card actions — wishlist + quick view */}
        <div className="absolute right-3 top-3 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            aria-label={liked ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={liked}
            onClick={(e) => {
              e.preventDefault();
              toggle(product);
            }}
            className="grid h-9 w-9 place-items-center rounded-full bg-white/85 text-charcoal shadow-sm backdrop-blur transition-all duration-300 hover:scale-105 hover:text-burgundy"
          >
            <Heart className={cn("h-[1.05rem] w-[1.05rem] transition-colors", liked && "fill-burgundy text-burgundy")} />
          </button>
          <button
            type="button"
            aria-label={`Quick view ${product.name}`}
            onClick={(e) => {
              e.preventDefault();
              setQuickOpen(true);
            }}
            className="grid h-9 w-9 place-items-center rounded-full bg-white/85 text-charcoal opacity-0 shadow-sm backdrop-blur transition-all duration-300 hover:scale-105 hover:text-burgundy group-hover:opacity-100"
          >
            <Eye className="h-[1.05rem] w-[1.05rem]" />
          </button>
        </div>

        {/* Quick add — slides up on hover */}
        <div className="absolute inset-x-3 bottom-3 z-20 translate-y-4 opacity-0 transition-all duration-500 ease-lux group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              addItem(product, 1);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-burgundy py-2.5 font-sans text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-ivory shadow-card transition-colors hover:bg-burgundy-deep"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add to bag
          </button>
        </div>
      </div>

      {/* Meta */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center gap-1.5">
          <span className="flex items-center gap-0.5 rounded-full bg-gold/15 px-2 py-0.5 text-[0.68rem] font-semibold text-gold-deep">
            <Star className="h-3 w-3 fill-gold-deep text-gold-deep" />
            {product.rating}
          </span>
          <span className="text-[0.68rem] text-charcoal-muted">({product.reviews})</span>
        </div>

        <h3 className="line-clamp-1 font-display text-lg leading-tight text-charcoal transition-colors group-hover:text-burgundy">
          {product.name}
        </h3>
        <p className="mt-0.5 font-sans text-[0.72rem] uppercase tracking-[0.1em] text-charcoal-muted">
          {product.category}
        </p>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-sans text-base font-semibold tabular-nums text-charcoal">
            {formatINR(product.price)}
          </span>
          {product.mrp && (
            <span className="font-sans text-xs tabular-nums text-charcoal-muted line-through">
              {formatINR(product.mrp)}
            </span>
          )}
        </div>
      </div>

      <QuickView product={product} open={quickOpen} onClose={() => setQuickOpen(false)} />
    </motion.article>
  );
}
