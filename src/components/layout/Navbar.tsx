"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { easeLux } from "@/lib/motion";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useSession } from "@/components/auth/SessionProvider";
import { SearchOverlay } from "@/components/search/SearchOverlay";

const links = [
  { label: "Necklaces", href: "/category/gold-necklaces" },
  { label: "Earrings", href: "/category/earrings" },
  { label: "Rings", href: "/category/rings" },
  { label: "18K", href: "/shop?purity=18" },
  { label: "14K", href: "/shop?purity=14" },
  { label: "Silver", href: "/category/silver-jewellery" },
  { label: "Shop All", href: "/shop" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { scrollY } = useScroll();
  const pathname = usePathname();
  const { count, openCart, hydrated } = useCart();
  const { count: wishCount, hydrated: wishHydrated } = useWishlist();
  const { role } = useSession();
  const isAdmin = role === "admin";
  // Guests are sent to sign-in; the account page is the post-login destination.
  const accountHref = isAdmin ? "/admin" : role === "guest" ? "/account/login?returnTo=%2Faccount" : "/account";

  // The transparent/light treatment only makes sense over the home hero.
  // Everywhere else the bar is solid from the top.
  const isHome = pathname === "/";
  const solid = scrolled || !isHome;

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Over the dark hero the bar is transparent with ivory text; on scroll it
  // becomes a solid ivory bar with charcoal text.
  const iconBtn = cn(
    "grid h-10 w-10 place-items-center rounded-full transition-colors duration-300",
    solid ? "text-charcoal hover:text-burgundy" : "text-ivory hover:text-gold-light",
  );

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, ease: easeLux, delay: 0.1 }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-lux",
          scrolled
            ? "border-b border-charcoal/10 bg-ivory/90 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <nav className="container-lux flex h-[4.5rem] items-center justify-between lg:h-[4.75rem]">
          <div className="flex flex-1 items-center gap-1">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
              className={cn(iconBtn, "lg:hidden")}
            >
              <Menu className="h-5 w-5" />
            </button>
            <ul className="hidden items-center gap-6 lg:flex">
              {links.slice(0, 3).map((l) => (
                <NavLink key={l.label} {...l} scrolled={solid} />
              ))}
            </ul>
          </div>

          <Link href="/" className="group flex flex-col items-center leading-none">
            <span
              className={cn(
                "font-display text-2xl tracking-[0.02em] transition-colors lg:text-[1.7rem]",
                solid ? "text-charcoal group-hover:text-burgundy" : "text-ivory group-hover:text-gold-light",
              )}
            >
              Durga
            </span>
            <span
              className={cn(
                "mt-0.5 font-sans text-[0.52rem] uppercase tracking-[0.42em] transition-colors",
                solid ? "text-charcoal-muted" : "text-ivory/70",
              )}
            >
              Jewellery
            </span>
          </Link>

          <div className="flex flex-1 items-center justify-end gap-1">
            <ul className="mr-2 hidden items-center gap-6 lg:flex">
              {links.slice(3).map((l) => (
                <NavLink key={l.label} {...l} scrolled={solid} />
              ))}
            </ul>
            <button type="button" aria-label="Search" onClick={() => setSearchOpen(true)} className={iconBtn}>
              <Search className="h-[1.15rem] w-[1.15rem]" />
            </button>
            {/* Wishlist — a customer affordance, hidden for admins. */}
            {!isAdmin && (
              <Link href="/wishlist" aria-label="Wishlist" className={cn(iconBtn, "relative hidden sm:grid")}>
                <Heart className="h-[1.15rem] w-[1.15rem]" />
                {wishHydrated && wishCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-burgundy px-1 text-[0.55rem] font-semibold text-ivory">
                    {wishCount}
                  </span>
                )}
              </Link>
            )}
            <Link
              href={accountHref}
              aria-label={isAdmin ? "Admin panel" : role === "guest" ? "Sign in" : "Account"}
              className={cn(
                iconBtn,
                "hidden sm:grid",
                isAdmin && "w-auto gap-1.5 px-3 sm:flex sm:items-center",
              )}
            >
              <User className="h-[1.15rem] w-[1.15rem]" />
              {isAdmin && <span className="text-[0.82rem] font-medium tracking-wide">Admin</span>}
            </Link>
            {/* The cart is a customer-only affordance — hidden for admins. */}
            {!isAdmin && (
              <button
                type="button"
                aria-label={`Shopping bag${hydrated && count > 0 ? `, ${count} ${count === 1 ? "item" : "items"}` : ""}`}
                onClick={openCart}
                className={cn(iconBtn, "relative")}
              >
                <ShoppingBag className="h-[1.15rem] w-[1.15rem]" />
                {hydrated && count > 0 && (
                  <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-burgundy px-1 text-[0.55rem] font-semibold text-ivory">
                    {count}
                  </span>
                )}
              </button>
            )}
          </div>
        </nav>
      </motion.header>

      {/* Mobile overlay menu */}
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] lg:hidden" initial="closed" animate="open" exit="closed">
            <motion.div
              variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }}
              transition={{ duration: 0.4 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-charcoal/50 backdrop-blur-sm"
            />
            <motion.div
              variants={{ closed: { x: "-100%" }, open: { x: 0 } }}
              transition={{ duration: 0.6, ease: easeLux }}
              className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-ivory noise-overlay"
            >
              <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5">
                <span className="font-display text-2xl text-charcoal">Durga</span>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-full text-charcoal hover:text-burgundy"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ul className="flex flex-col gap-1 px-6 py-8">
                {links.map((l, i) => (
                  <motion.li
                    key={l.label}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.06, ease: easeLux, duration: 0.5 }}
                  >
                    <Link
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="block border-b border-charcoal/5 py-4 font-display text-3xl text-charcoal transition-colors hover:text-burgundy"
                    >
                      {l.label}
                    </Link>
                  </motion.li>
                ))}
                <motion.li
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + links.length * 0.06, ease: easeLux, duration: 0.5 }}
                >
                  <Link
                    href={accountHref}
                    onClick={() => setOpen(false)}
                    className="block border-b border-charcoal/5 py-4 font-display text-3xl text-charcoal transition-colors hover:text-burgundy"
                  >
                    {isAdmin ? "Admin Dashboard" : role === "guest" ? "Sign in" : "Account"}
                  </Link>
                </motion.li>
                {!isAdmin && (
                  <motion.li
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + (links.length + 1) * 0.06, ease: easeLux, duration: 0.5 }}
                  >
                    <Link
                      href="/wishlist"
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between border-b border-charcoal/5 py-4 font-display text-3xl text-charcoal transition-colors hover:text-burgundy"
                    >
                      Wishlist
                      {wishHydrated && wishCount > 0 && (
                        <span className="grid h-7 min-w-7 place-items-center rounded-full bg-burgundy px-2 font-sans text-sm text-ivory">
                          {wishCount}
                        </span>
                      )}
                    </Link>
                  </motion.li>
                )}
              </ul>
              <div className="mt-auto px-6 pb-10">
                <p className="eyebrow mb-3">Visit us</p>
                <p className="font-display text-xl text-charcoal">Johari Bazaar, Jaipur</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function NavLink({ label, href, scrolled }: { label: string; href: string; scrolled: boolean }) {
  return (
    <li>
      <Link
        href={href}
        className={cn(
          "group relative font-sans text-[0.82rem] font-medium tracking-wide transition-colors",
          scrolled ? "text-charcoal hover:text-burgundy" : "text-ivory hover:text-gold-light",
        )}
      >
        {label}
        <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-gold transition-all duration-500 ease-lux group-hover:w-full" />
      </Link>
    </li>
  );
}
