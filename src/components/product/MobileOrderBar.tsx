"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/products";
import { buildWhatsAppUrl, SITE } from "@/lib/site";
import { formatINR } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useCart } from "@/components/cart/CartProvider";

/**
 * Sticky mobile-only order bar. Slides up once the inline purchase block
 * (element id="buy-box") has scrolled above the viewport, giving a persistent
 * shortcut to order on WhatsApp / add to bag.
 */
export function MobileOrderBar({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [show, setShow] = useState(false);
  const [pageUrl, setPageUrl] = useState("");

  useEffect(() => {
    setPageUrl(window.location.href);

    const el = document.getElementById("buy-box");
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show only after the buy box has scrolled up out of view.
        setShow(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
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
      pageUrl ? `• Link: ${pageUrl}` : "",
      "",
      "Please share availability, making charges and delivery details.",
    ].filter(Boolean);
    return buildWhatsAppUrl(lines.join("\n"));
  }, [product, pageUrl]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: "110%" }}
          animate={{ y: "0%" }}
          exit={{ y: "110%" }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-charcoal/10 bg-white/95 backdrop-blur-lg lg:hidden"
        >
          <div className="flex items-center gap-3 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            {/* Thumbnail + price */}
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-ivory-200">
              <Image src={product.image} alt="" fill sizes="44px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-shrink">
              <p className="truncate font-sans text-[0.72rem] font-medium text-charcoal">{product.name}</p>
              <div className="flex items-baseline gap-1.5">
                <span className="font-sans text-sm font-semibold tabular-nums text-charcoal">
                  {formatINR(product.price)}
                </span>
                {product.mrp && (
                  <span className="font-sans text-[0.68rem] tabular-nums text-charcoal-muted line-through">
                    {formatINR(product.mrp)}
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label="Add to bag"
                onClick={() => addItem(product, 1)}
                className="grid h-11 w-11 place-items-center rounded-full bg-burgundy text-ivory transition-colors hover:bg-burgundy-deep"
              >
                <ShoppingBag className="h-[1.15rem] w-[1.15rem]" />
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-5 font-sans text-[0.8rem] font-semibold text-white transition-colors hover:bg-[#1eb955]"
              >
                <WhatsAppIcon className="h-[1.2rem] w-[1.2rem]" />
                Order
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
