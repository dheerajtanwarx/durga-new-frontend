import Link from "next/link";
import { Instagram, Facebook, Youtube, Mail } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { categorySlug } from "@/lib/products";

const cat = (name: string) => ({ label: name, href: `/category/${categorySlug(name)}` });
const stub = (label: string) => ({ label, href: "#" });

const columns = [
  {
    title: "Shop",
    links: [cat("Gold Necklaces"), cat("Earrings"), cat("Bangles"), cat("Rings"), { label: "Shop All", href: "/shop" }],
  },
  {
    title: "Collections",
    links: [stub("Daily Wear"), stub("Festive"), cat("Silver Jewellery"), cat("Mangalsutra"), stub("New Arrivals")],
  },
  {
    title: "Help",
    links: [stub("Track Order"), stub("Shipping & Returns"), stub("Care Guide"), stub("Size Guide"), stub("Contact Us")],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-charcoal text-ivory noise-overlay">
      {/* Newsletter bar */}
      <div className="border-b border-ivory/10">
        <div className="container-lux flex flex-col items-center justify-between gap-5 py-10 text-center md:flex-row md:text-left">
          <div>
            <h3 className="font-display text-2xl text-ivory">Join the inner circle</h3>
            <p className="mt-1 text-sm text-ivory/60">Early access to drops, festive offers & live gold rates.</p>
          </div>
          <form className="flex w-full max-w-md gap-2">
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ivory/40" />
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                autoComplete="email"
                placeholder="Your email"
                className="h-12 w-full rounded-full border border-ivory/20 bg-ivory/5 pl-11 pr-4 text-sm text-ivory placeholder:text-ivory/40 outline-none transition-colors focus:border-gold"
              />
            </div>
            <button
              type="submit"
              className="h-12 shrink-0 rounded-full bg-burgundy px-6 font-sans text-[0.78rem] font-semibold uppercase tracking-[0.1em] text-ivory transition-colors hover:bg-burgundy-light"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="container-lux relative z-10 py-14 lg:py-16">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
          {/* Brand */}
          <Reveal className="col-span-2">
            <span className="font-display text-4xl text-ivory">Durga</span>
            <p className="mt-4 max-w-xs text-pretty text-sm leading-relaxed text-ivory/60">
              Hand-crafted gold & silver jewellery from Jaipur. BIS-hallmarked, transparently priced,
              made for every day and every celebration.
            </p>
            <div className="mt-6 flex gap-2.5">
              {[Instagram, Facebook, Youtube].map((Icon, i) => (
                <Link
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20 text-ivory/70 transition-all duration-300 hover:border-gold hover:text-gold"
                >
                  <Icon className="h-[1.05rem] w-[1.05rem]" />
                </Link>
              ))}
            </div>
          </Reveal>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="eyebrow mb-5 text-gold-light">{col.title}</h4>
              <ul className="flex flex-col gap-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-ivory/60 transition-colors duration-300 hover:text-ivory"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-ivory/10 pt-8 text-xs text-ivory/45 sm:flex-row">
          <p>© {new Date().getFullYear()} Durga Jewellery. BIS Hallmarked. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="transition-colors hover:text-ivory/80">
              Privacy
            </Link>
            <Link href="#" className="transition-colors hover:text-ivory/80">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
