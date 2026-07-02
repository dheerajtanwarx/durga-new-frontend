"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart, cartWhatsAppUrl } from "@/components/cart/CartProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";

export default function CartPage() {
  const { items, count, subtotal, hydrated, setQty, removeItem } = useCart();

  return (
    <div className="pt-[4.75rem]">
      {/* Header */}
      <section className="border-b border-charcoal/10 bg-white">
        <div className="container-lux py-8 lg:py-10">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-[0.76rem] text-charcoal-muted">
            <Link href="/" className="transition-colors hover:text-burgundy">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-charcoal">Bag</span>
          </nav>
          <h1 className="display text-[2.4rem] leading-none text-charcoal sm:text-[3rem]">
            Your Bag {hydrated && count > 0 && <span className="text-charcoal-muted">({count})</span>}
          </h1>
        </div>
      </section>

      <section className="container-lux py-10 lg:py-14">
        {!hydrated ? (
          <div className="py-24 text-center text-charcoal-muted">Loading your bag…</div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-6 py-20 text-center">
            <div className="grid h-24 w-24 place-items-center rounded-full bg-ivory-200">
              <ShoppingBag className="h-10 w-10 text-gold-deep" />
            </div>
            <div>
              <h2 className="font-display text-3xl text-charcoal">Your bag is empty</h2>
              <p className="mx-auto mt-2 max-w-sm text-pretty text-charcoal-muted">
                Explore hand-crafted gold & silver and add a piece to begin your order.
              </p>
            </div>
            <Button href="/shop" variant="primary" withArrow>
              Start shopping
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.6fr_1fr]">
            {/* Line items */}
            <div>
              <ul className="divide-y divide-charcoal/10 border-y border-charcoal/10">
                {items.map((item) => (
                  <motion.li
                    key={item.slug}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-4 py-6 sm:gap-6"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      className="relative h-32 w-24 shrink-0 overflow-hidden rounded-xl bg-ivory-200 sm:h-36 sm:w-32"
                    >
                      <Image src={item.image} alt={item.name} fill sizes="128px" className="object-cover" />
                    </Link>

                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            href={`/product/${item.slug}`}
                            className="font-display text-xl text-charcoal transition-colors hover:text-burgundy"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-1 text-[0.72rem] uppercase tracking-[0.1em] text-charcoal-muted">
                            {item.category} · {item.purity}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.slug)}
                          aria-label={`Remove ${item.name}`}
                          className="grid h-9 w-9 place-items-center rounded-full text-charcoal-muted transition-colors hover:bg-burgundy/10 hover:text-burgundy"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-4">
                        <div className="flex items-center rounded-full border border-charcoal/20">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => setQty(item.slug, item.qty - 1)}
                            className="grid h-9 w-9 place-items-center rounded-full text-charcoal transition-colors hover:text-burgundy"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-8 text-center text-sm font-semibold tabular-nums">{item.qty}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => setQty(item.slug, item.qty + 1)}
                            className="grid h-9 w-9 place-items-center rounded-full text-charcoal transition-colors hover:text-burgundy"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="font-sans text-base font-semibold tabular-nums text-charcoal">
                            {formatINR(item.lineTotal)}
                          </p>
                          {item.qty > 1 && (
                            <p className="text-[0.72rem] text-charcoal-muted">{formatINR(item.price)} each</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.li>
                ))}
              </ul>

              <div className="mt-6">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-burgundy transition-colors hover:text-burgundy-deep"
                >
                  <ChevronRight className="h-4 w-4 rotate-180" /> Continue shopping
                </Link>
              </div>
            </div>

            {/* Order summary */}
            <aside className="h-fit rounded-2xl border border-charcoal/10 bg-white p-6 lg:sticky lg:top-24">
              <h2 className="font-display text-2xl text-charcoal">Order Summary</h2>
              <dl className="mt-5 flex flex-col gap-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-charcoal-muted">Subtotal ({count} {count === 1 ? "item" : "items"})</dt>
                  <dd className="font-semibold tabular-nums text-charcoal">{formatINR(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-charcoal-muted">Shipping</dt>
                  <dd className="font-medium text-burgundy">Free</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-charcoal-muted">Making charges</dt>
                  <dd className="text-charcoal-muted">On WhatsApp</dd>
                </div>
              </dl>
              <div className="mt-5 flex items-baseline justify-between border-t border-charcoal/10 pt-5">
                <span className="font-display text-lg text-charcoal">Total</span>
                <span className="font-display text-3xl text-charcoal">{formatINR(subtotal)}</span>
              </div>

              <Link
                href="/checkout"
                className="mt-6 flex h-14 items-center justify-center gap-2 rounded-full bg-burgundy font-sans text-[0.85rem] font-semibold uppercase tracking-[0.08em] text-ivory shadow-card transition-all duration-300 hover:bg-burgundy-deep hover:-translate-y-0.5"
              >
                Proceed to Checkout
              </Link>
              <a
                href={cartWhatsAppUrl(items, subtotal)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex h-14 items-center justify-center gap-2.5 rounded-full border border-[#25D366] bg-[#25D366]/10 font-sans text-[0.9rem] font-semibold text-[#128C4B] transition-colors hover:bg-[#25D366]/20"
              >
                <WhatsAppIcon className="h-[1.3rem] w-[1.3rem]" />
                Quick order on WhatsApp
              </a>
              <p className="mt-4 text-center text-[0.72rem] text-charcoal-muted">
                Instant reply · Cash on Delivery available · BIS Hallmarked
              </p>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
