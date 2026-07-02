"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, ShoppingBag, Star, X } from "lucide-react";
import type { Product } from "@/lib/products";
import { formatINR, cn } from "@/lib/utils";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { Badge } from "@/components/ui/Badge";
import { easeLux } from "@/lib/motion";

/** A lightweight product preview modal — buy without leaving the listing. */
export function QuickView({
  product,
  open,
  onClose,
}: {
  product: Product;
  open: boolean;
  onClose: () => void;
}) {
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const liked = has(product.slug);
  const [active, setActive] = useState(0);
  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const discount = product.mrp ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;

  useEffect(() => {
    if (!open) return;
    setActive(0);
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-charcoal/50 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.35, ease: easeLux }}
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${product.name}`}
            className="relative grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-hidden rounded-3xl bg-ivory shadow-2xl sm:grid-cols-2"
          >
            <button
              type="button"
              aria-label="Close quick view"
              onClick={onClose}
              className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/85 text-charcoal shadow-sm backdrop-blur hover:text-burgundy"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Gallery */}
            <div className="flex flex-col gap-2 p-3 sm:p-4">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-ivory-200">
                <Image src={gallery[active]} alt={product.name} fill sizes="(max-width:640px) 100vw, 40vw" className="object-cover" />
              </div>
              {gallery.length > 1 && (
                <div className="flex gap-2">
                  {gallery.slice(0, 4).map((src, i) => (
                    <button
                      key={src + i}
                      type="button"
                      onClick={() => setActive(i)}
                      aria-label={`View image ${i + 1}`}
                      className={cn(
                        "relative aspect-square w-14 overflow-hidden rounded-lg border-2 transition-all",
                        i === active ? "border-burgundy" : "border-transparent opacity-70 hover:opacity-100",
                      )}
                    >
                      <Image src={src} alt="" fill sizes="56px" className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="flex flex-col overflow-y-auto p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <span className="eyebrow">{product.category}</span>
                {product.tag && <Badge tone={product.tag === "New" ? "gold" : "burgundy"}>{product.tag}</Badge>}
              </div>
              <h2 className="mt-2 font-display text-2xl leading-tight text-charcoal sm:text-3xl">{product.name}</h2>

              <div className="mt-2 flex items-center gap-2">
                <span className="flex items-center gap-1 rounded-full bg-gold/15 px-2 py-0.5 text-[0.72rem] font-semibold text-gold-deep">
                  <Star className="h-3 w-3 fill-gold-deep text-gold-deep" />
                  {product.rating}
                </span>
                <span className="text-[0.72rem] text-charcoal-muted">{product.reviews} reviews</span>
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
                <span className="font-display text-3xl text-charcoal">{formatINR(product.price)}</span>
                {product.mrp && <span className="text-base text-charcoal-muted line-through">{formatINR(product.mrp)}</span>}
                {discount > 0 && (
                  <span className="rounded-full bg-burgundy/10 px-2 py-0.5 text-[0.72rem] font-semibold text-burgundy">
                    {discount}% off
                  </span>
                )}
              </div>

              <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-charcoal-soft">{product.description}</p>

              <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-lg border border-charcoal/10 bg-white px-3 py-2">
                  <dt className="text-[0.64rem] uppercase tracking-[0.1em] text-charcoal-muted">Purity</dt>
                  <dd className="mt-0.5 font-medium text-charcoal">{product.purity}</dd>
                </div>
                <div className="rounded-lg border border-charcoal/10 bg-white px-3 py-2">
                  <dt className="text-[0.64rem] uppercase tracking-[0.1em] text-charcoal-muted">Weight</dt>
                  <dd className="mt-0.5 font-medium text-charcoal">{product.weight}</dd>
                </div>
              </dl>

              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    addItem(product, 1);
                    onClose();
                  }}
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-burgundy px-5 text-sm font-semibold uppercase tracking-[0.08em] text-ivory transition-colors hover:bg-burgundy-deep"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Bag
                </button>
                <button
                  type="button"
                  aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                  aria-pressed={liked}
                  onClick={() => toggle(product)}
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-charcoal/20 text-charcoal transition-all hover:border-burgundy hover:text-burgundy"
                >
                  <Heart className={cn("h-5 w-5", liked && "fill-burgundy text-burgundy")} />
                </button>
              </div>

              <Link
                href={`/product/${product.slug}`}
                onClick={onClose}
                className="mt-3 text-center text-sm font-medium text-burgundy hover:text-burgundy-deep"
              >
                View full details →
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
