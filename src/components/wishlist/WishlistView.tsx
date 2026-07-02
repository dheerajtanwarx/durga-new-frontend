"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Share2, ShoppingBag, Trash2, X, Check } from "lucide-react";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useCart } from "@/components/cart/CartProvider";
import { ProductCard } from "@/components/ui/ProductCard";
import { Button } from "@/components/ui/Button";

export function WishlistView() {
  const { items, hydrated, remove, clear } = useWishlist();
  const { addItem } = useCart();
  const [shared, setShared] = useState(false);

  const moveAllToCart = () => {
    items.forEach((p) => addItem(p, 1));
  };

  const share = async () => {
    // Encode the wishlist as slugs so a recipient lands on a pre-filled view.
    const url = `${window.location.origin}/wishlist?items=${items.map((p) => p.slug).join(",")}`;
    const payload = { title: "My Durga Jewellery wishlist", text: "Take a look at the pieces I've saved.", url };
    try {
      if (navigator.share) {
        await navigator.share(payload);
        return;
      }
      await navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      /* user dismissed the share sheet */
    }
  };

  // Avoid a hydration mismatch on the persisted (client-only) list.
  if (!hydrated) {
    return <div className="min-h-[40vh]" aria-hidden />;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-6 py-24 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-burgundy/10">
          <Heart className="h-7 w-7 text-burgundy" />
        </span>
        <div>
          <h1 className="font-display text-3xl text-charcoal">Your wishlist is empty</h1>
          <p className="mx-auto mt-2 max-w-sm text-pretty text-sm text-charcoal-muted">
            Tap the heart on any piece to save it here — your list stays with you, even before you sign in.
          </p>
        </div>
        <Button href="/shop" variant="primary">
          Explore the collection
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Saved by you</span>
          <h1 className="mt-2 font-display text-3xl text-charcoal sm:text-4xl">
            Wishlist{" "}
            <span className="align-middle text-lg font-normal text-charcoal-muted">
              ({items.length} {items.length === 1 ? "piece" : "pieces"})
            </span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={moveAllToCart}
            className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-burgundy-deep"
          >
            <ShoppingBag className="h-4 w-4" />
            Move all to bag
          </button>
          <button
            type="button"
            onClick={share}
            className="inline-flex items-center gap-2 rounded-full border border-charcoal/20 px-5 py-2.5 text-sm font-medium text-charcoal-soft transition-colors hover:border-burgundy hover:text-burgundy"
          >
            {shared ? <Check className="h-4 w-4 text-green-600" /> : <Share2 className="h-4 w-4" />}
            {shared ? "Link copied" : "Share"}
          </button>
          <button
            type="button"
            onClick={clear}
            className="inline-flex items-center gap-2 rounded-full border border-charcoal/20 px-5 py-2.5 text-sm font-medium text-charcoal-soft transition-colors hover:border-burgundy hover:text-burgundy"
          >
            <Trash2 className="h-4 w-4" />
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {items.map((p) => (
            <motion.div
              key={p.slug}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.25 }}
              className="relative"
            >
              <ProductCard product={p} />
              <button
                type="button"
                aria-label={`Remove ${p.name} from wishlist`}
                onClick={() => remove(p.slug)}
                className="absolute -right-2 -top-2 z-30 grid h-8 w-8 place-items-center rounded-full bg-charcoal text-ivory shadow-card transition-transform hover:scale-105"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-10 flex justify-center">
        <Link href="/shop" className="text-sm font-medium text-burgundy hover:text-burgundy-deep">
          ← Continue shopping
        </Link>
      </div>
    </div>
  );
}
