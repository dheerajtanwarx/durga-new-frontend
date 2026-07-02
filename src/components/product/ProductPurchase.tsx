"use client";

import { useEffect, useMemo, useState } from "react";
import { Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/products";
import { buildWhatsAppUrl, SITE } from "@/lib/site";
import { formatINR, cn } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";

export function ProductPurchase({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const liked = has(product.slug);
  const [qty, setQty] = useState(1);
  const [pageUrl, setPageUrl] = useState("");

  useEffect(() => {
    setPageUrl(window.location.href);
  }, []);

  const whatsappHref = useMemo(() => {
    const lines = [
      `Hello ${SITE.name}! 🙏`,
      "",
      "I'd like to order this piece:",
      `*${product.name}*`,
      `• Category: ${product.category}`,
      `• Purity: ${product.purity}`,
      `• Price: ${formatINR(product.price)}`,
      `• Quantity: ${qty}`,
      pageUrl ? `• Link: ${pageUrl}` : "",
      "",
      "Please share availability, making charges and delivery details.",
    ].filter(Boolean);
    return buildWhatsAppUrl(lines.join("\n"));
  }, [product, qty, pageUrl]);

  return (
    <div className="flex flex-col gap-5">
      {/* Quantity */}
      <div className="flex items-center gap-4">
        <span className="font-sans text-sm font-medium text-charcoal">Quantity</span>
        <div className="flex items-center rounded-full border border-charcoal/20">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            className="grid h-10 w-10 place-items-center rounded-full text-charcoal transition-colors hover:text-burgundy disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center font-sans text-sm font-semibold tabular-nums">{qty}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQty((q) => Math.min(9, q + 1))}
            className="grid h-10 w-10 place-items-center rounded-full text-charcoal transition-colors hover:text-burgundy"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Primary CTA — Order on WhatsApp */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-14 items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-8 font-sans text-[0.9rem] font-semibold text-white shadow-card transition-all duration-300 hover:bg-[#1eb955] hover:-translate-y-0.5"
      >
        <WhatsAppIcon className="h-[1.35rem] w-[1.35rem]" />
        Order on WhatsApp
      </a>

      {/* Secondary actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => addItem(product, qty)}
          className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-burgundy px-6 font-sans text-[0.85rem] font-semibold uppercase tracking-[0.08em] text-ivory transition-all duration-300 hover:bg-burgundy-deep"
        >
          <ShoppingBag className="h-[1.15rem] w-[1.15rem]" />
          Add to Bag
        </button>
        <button
          type="button"
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={liked}
          onClick={() => toggle(product)}
          className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-charcoal/20 text-charcoal transition-all duration-300 hover:border-burgundy hover:text-burgundy"
        >
          <Heart className={cn("h-5 w-5 transition-colors", liked && "fill-burgundy text-burgundy")} />
        </button>
      </div>

      <p className="text-center font-sans text-xs text-charcoal-muted">
        Instant reply on WhatsApp · Free insured shipping · Cash on Delivery available
      </p>
    </div>
  );
}
