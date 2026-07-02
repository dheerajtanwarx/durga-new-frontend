"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Info, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart, cartWhatsAppUrl } from "./CartProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";
import { easeLux } from "@/lib/motion";

export function CartDrawer() {
  const { items, count, subtotal, isOpen, closeCart, setQty, removeItem, notices, dismissNotices } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className="fixed inset-0 z-[70]" initial="closed" animate="open" exit="closed">
          {/* Scrim */}
          <motion.div
            variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }}
            transition={{ duration: 0.35 }}
            onClick={closeCart}
            className="absolute inset-0 bg-charcoal/50 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.aside
            variants={{ closed: { x: "100%" }, open: { x: 0 } }}
            transition={{ duration: 0.5, ease: easeLux }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-ivory shadow-lift"
            role="dialog"
            aria-label="Shopping bag"
          >
            {/* Header */}
            <header className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-burgundy" />
                <h2 className="font-display text-xl text-charcoal">
                  Your Bag {count > 0 && <span className="text-charcoal-muted">({count})</span>}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close bag"
                className="grid h-10 w-10 place-items-center rounded-full text-charcoal transition-colors hover:text-burgundy"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {/* Sync notices — surfaced after a guest→account cart merge. */}
            {notices.length > 0 && (
              <div className="border-b border-gold/30 bg-gold/10 px-6 py-3">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
                  <ul className="flex-1 space-y-1 text-[0.78rem] text-charcoal-soft">
                    {notices.slice(0, 4).map((n, i) => (
                      <li key={i}>{n.message}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={dismissNotices}
                    aria-label="Dismiss notices"
                    className="text-charcoal-muted hover:text-burgundy"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Items */}
            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
                <div className="grid h-20 w-20 place-items-center rounded-full bg-ivory-200">
                  <ShoppingBag className="h-8 w-8 text-gold-deep" />
                </div>
                <div>
                  <p className="font-display text-2xl text-charcoal">Your bag is empty</p>
                  <p className="mt-2 text-sm text-charcoal-muted">Add a piece to begin your order.</p>
                </div>
                <Button href="/shop" variant="primary" withArrow>
                  Start shopping
                </Button>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-charcoal/8 overflow-y-auto px-6">
                  {items.map((item) => (
                    <li key={item.slug} className="flex gap-4 py-5">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-ivory-200"
                      >
                        <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                      </Link>

                      <div className="flex flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={closeCart}
                            className="font-display text-lg leading-tight text-charcoal transition-colors hover:text-burgundy"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.slug)}
                            aria-label={`Remove ${item.name}`}
                            className="text-charcoal-muted transition-colors hover:text-burgundy"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-0.5 text-[0.72rem] uppercase tracking-[0.1em] text-charcoal-muted">
                          {item.category}
                        </p>

                        <div className="mt-auto flex items-center justify-between pt-3">
                          {/* Qty stepper */}
                          <div className="flex items-center rounded-full border border-charcoal/20">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => setQty(item.slug, item.qty - 1)}
                              className="grid h-8 w-8 place-items-center rounded-full text-charcoal transition-colors hover:text-burgundy"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-sm font-semibold tabular-nums">{item.qty}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => setQty(item.slug, item.qty + 1)}
                              className="grid h-8 w-8 place-items-center rounded-full text-charcoal transition-colors hover:text-burgundy"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="font-sans text-sm font-semibold tabular-nums text-charcoal">
                            {formatINR(item.lineTotal)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Footer */}
                <footer className="border-t border-charcoal/10 px-6 py-5">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-sans text-sm text-charcoal-muted">Subtotal</span>
                    <span className="font-display text-2xl text-charcoal">{formatINR(subtotal)}</span>
                  </div>
                  <p className="mb-4 text-[0.72rem] text-charcoal-muted">
                    Shipping & making charges confirmed on WhatsApp. Free insured delivery.
                  </p>
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="mb-3 flex h-14 items-center justify-center rounded-full bg-burgundy font-sans text-[0.85rem] font-semibold uppercase tracking-[0.08em] text-ivory transition-all duration-300 hover:bg-burgundy-deep"
                  >
                    Checkout
                  </Link>
                  <a
                    href={cartWhatsAppUrl(items, subtotal)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mb-3 flex h-12 items-center justify-center gap-2.5 rounded-full border border-[#25D366] bg-[#25D366]/10 font-sans text-[0.85rem] font-semibold text-[#128C4B] transition-colors hover:bg-[#25D366]/20"
                  >
                    <WhatsAppIcon className="h-[1.2rem] w-[1.2rem]" />
                    Quick order on WhatsApp
                  </a>
                  <Link
                    href="/cart"
                    onClick={closeCart}
                    className="flex items-center justify-center font-sans text-[0.8rem] font-medium text-charcoal-muted transition-colors hover:text-burgundy"
                  >
                    View full bag
                  </Link>
                </footer>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
