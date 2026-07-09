"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, PackageOpen, SlidersHorizontal, X } from "lucide-react";
import { categories, type Product } from "@/lib/products";
import { ProductCard } from "@/components/ui/ProductCard";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { staggerChild, easeLux } from "@/lib/motion";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating" | "discount";
type Metal = "Gold" | "Silver";
type Purity = 24 | 22 | 18 | 14 | 925;
type PriceBucket = "all" | "u10" | "10-50" | "50-100" | "o100";

const purityFilters: { value: Purity; label: string }[] = [
  { value: 24, label: "24K" },
  { value: 22, label: "22K" },
  { value: 18, label: "18K" },
  { value: 14, label: "14K" },
  { value: 925, label: "925 Silver" },
];
const purityLabelOf = (p: Purity) => purityFilters.find((x) => x.value === p)?.label ?? `${p}`;

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "discount", label: "Biggest Saving" },
];

const priceBuckets: { value: PriceBucket; label: string; test: (p: number) => boolean }[] = [
  { value: "all", label: "Any price", test: () => true },
  { value: "u10", label: "Under ₹10,000", test: (p) => p < 10000 },
  { value: "10-50", label: "₹10,000 – ₹50,000", test: (p) => p >= 10000 && p < 50000 },
  { value: "50-100", label: "₹50,000 – ₹1,00,000", test: (p) => p >= 50000 && p < 100000 },
  { value: "o100", label: "Above ₹1,00,000", test: (p) => p >= 100000 },
];

const discountOf = (p: Product) => (p.mrp ? (p.mrp - p.price) / p.mrp : 0);
const PREFS_KEY = "durga-shop-filters";

interface ShopListingProps {
  products: Product[];
  /** Category name to pre-select; "All" shows everything. */
  initialCategory?: string;
  /** Karat/fineness to pre-select from a deep link (e.g. /shop?purity=18). */
  initialPurity?: Purity;
}

interface Filters {
  metals: Metal[];
  purities: Purity[];
  price: PriceBucket;
  discountOnly: boolean;
  newOnly: boolean;
  bestsellerOnly: boolean;
  sort: SortKey;
}

const DEFAULT_FILTERS: Filters = {
  metals: [],
  purities: [],
  price: "all",
  discountOnly: false,
  newOnly: false,
  bestsellerOnly: false,
  sort: "featured",
};

export function ShopListing({ products, initialCategory = "All", initialPurity }: ShopListingProps) {
  const [category, setCategory] = useState(initialCategory);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [panelOpen, setPanelOpen] = useState(false);

  const chips = ["All", ...categories.map((c) => c.name)];

  // Restore + persist saved filter preferences (not the category — that's
  // route-driven). Loaded after mount to avoid a hydration mismatch. A
  // deep-linked purity (?purity=18) takes precedence over saved prefs.
  useEffect(() => {
    let restored = DEFAULT_FILTERS;
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) restored = { ...DEFAULT_FILTERS, ...JSON.parse(raw) };
    } catch {
      /* ignore */
    }
    if (initialPurity) restored = { ...restored, purities: [initialPurity] };
    setFilters(restored);
  }, [initialPurity]);

  useEffect(() => {
    localStorage.setItem(PREFS_KEY, JSON.stringify(filters));
  }, [filters]);

  useEffect(() => {
    document.body.style.overflow = panelOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [panelOpen]);

  const bucket = priceBuckets.find((b) => b.value === filters.price)!;

  const activeCount =
    filters.metals.length +
    filters.purities.length +
    (filters.price !== "all" ? 1 : 0) +
    (filters.discountOnly ? 1 : 0) +
    (filters.newOnly ? 1 : 0) +
    (filters.bestsellerOnly ? 1 : 0);

  const visible = useMemo(() => {
    let list = category === "All" ? products : products.filter((p) => p.category === category);
    list = list.filter((p) => {
      if (filters.metals.length && !filters.metals.includes(p.metal)) return false;
      if (filters.purities.length && !(p.purityKarat && filters.purities.includes(p.purityKarat))) return false;
      if (!bucket.test(p.price)) return false;
      if (filters.discountOnly && discountOf(p) <= 0) return false;
      if (filters.newOnly && p.tag !== "New") return false;
      if (filters.bestsellerOnly && !p.bestseller) return false;
      return true;
    });
    list = [...list];
    switch (filters.sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "discount":
        list.sort((a, b) => discountOf(b) - discountOf(a));
        break;
    }
    return list;
  }, [products, category, filters, bucket]);

  const toggleMetal = (m: Metal) =>
    setFilters((f) => ({
      ...f,
      metals: f.metals.includes(m) ? f.metals.filter((x) => x !== m) : [...f.metals, m],
    }));

  const togglePurity = (p: Purity) =>
    setFilters((f) => ({
      ...f,
      purities: f.purities.includes(p) ? f.purities.filter((x) => x !== p) : [...f.purities, p],
    }));

  const clearFilters = () =>
    setFilters((f) => ({ ...DEFAULT_FILTERS, sort: f.sort }));

  return (
    <div>
      {/* Category chips */}
      <div className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 pb-2 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0">
        {chips.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 font-sans text-[0.8rem] font-medium transition-all duration-300",
              category === c
                ? "border-burgundy bg-burgundy text-ivory"
                : "border-charcoal/15 text-charcoal-soft hover:border-burgundy hover:text-burgundy",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="mb-8 flex items-center justify-between gap-4 border-y border-charcoal/10 py-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2 text-sm font-medium text-charcoal transition-colors hover:border-burgundy hover:text-burgundy"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeCount > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-burgundy px-1.5 text-[0.62rem] font-semibold text-ivory">
                {activeCount}
              </span>
            )}
          </button>
          <p className="hidden font-sans text-sm text-charcoal-muted sm:block">
            <span className="font-semibold text-charcoal tabular-nums">{visible.length}</span>{" "}
            {visible.length === 1 ? "piece" : "pieces"}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-charcoal-muted">
          <span className="hidden sm:inline">Sort by</span>
          <div className="relative">
            <select
              value={filters.sort}
              onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value as SortKey }))}
              className="appearance-none rounded-full border border-charcoal/15 bg-white py-2 pl-4 pr-9 font-sans text-sm font-medium text-charcoal outline-none transition-colors hover:border-burgundy focus:border-burgundy"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
          </div>
        </label>
      </div>

      {/* Active filter pills */}
      {activeCount > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {filters.metals.map((m) => (
            <FilterPill key={m} label={m} onClear={() => toggleMetal(m)} />
          ))}
          {filters.purities.map((p) => (
            <FilterPill key={p} label={purityLabelOf(p)} onClear={() => togglePurity(p)} />
          ))}
          {filters.price !== "all" && (
            <FilterPill label={bucket.label} onClear={() => setFilters((f) => ({ ...f, price: "all" }))} />
          )}
          {filters.discountOnly && (
            <FilterPill label="On offer" onClear={() => setFilters((f) => ({ ...f, discountOnly: false }))} />
          )}
          {filters.newOnly && (
            <FilterPill label="New arrivals" onClear={() => setFilters((f) => ({ ...f, newOnly: false }))} />
          )}
          {filters.bestsellerOnly && (
            <FilterPill label="Best sellers" onClear={() => setFilters((f) => ({ ...f, bestsellerOnly: false }))} />
          )}
          <button type="button" onClick={clearFilters} className="text-sm font-medium text-burgundy hover:text-burgundy-deep">
            Clear all
          </button>
        </div>
      )}

      {/* Grid / empty state */}
      <AnimatePresence mode="wait">
        {visible.length > 0 ? (
          <motion.div
            key={`${category}-${JSON.stringify(filters)}`}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0 }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
            className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
          >
            {visible.map((p) => (
              <motion.div key={p.slug} variants={staggerChild}>
                <ProductCard product={p} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-5 py-20 text-center"
          >
            <PackageOpen className="h-12 w-12 text-gold-deep" />
            <div>
              <h3 className="font-display text-2xl text-charcoal">No pieces match those filters</h3>
              <p className="mx-auto mt-2 max-w-sm text-pretty text-sm text-charcoal-muted">
                Try widening your filters{activeCount > 0 ? "" : ` for ${category}`} to see more of the house.
              </p>
            </div>
            {activeCount > 0 ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-full bg-burgundy px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-burgundy-deep"
              >
                Clear filters
              </button>
            ) : (
              <Button href="/shop" variant="primary">
                Browse all jewellery
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter drawer */}
      <AnimatePresence>
        {panelOpen && (
          <motion.div className="fixed inset-0 z-[65]" initial="closed" animate="open" exit="closed">
            <motion.div
              variants={{ closed: { opacity: 0 }, open: { opacity: 1 } }}
              onClick={() => setPanelOpen(false)}
              className="absolute inset-0 bg-charcoal/50 backdrop-blur-sm"
            />
            <motion.div
              variants={{ closed: { x: "100%" }, open: { x: 0 } }}
              transition={{ duration: 0.5, ease: easeLux }}
              className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-ivory"
            >
              <div className="flex items-center justify-between border-b border-charcoal/10 px-5 py-4">
                <h2 className="font-display text-xl text-charcoal">Filters</h2>
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => setPanelOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full text-charcoal-muted hover:text-burgundy"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5">
                <FilterGroup label="Metal">
                  <div className="flex flex-wrap gap-2">
                    {(["Gold", "Silver"] as Metal[]).map((m) => (
                      <Toggle key={m} active={filters.metals.includes(m)} onClick={() => toggleMetal(m)}>
                        {m}
                      </Toggle>
                    ))}
                  </div>
                </FilterGroup>

                <FilterGroup label="Purity (Karat)">
                  <div className="flex flex-wrap gap-2">
                    {purityFilters.map((p) => (
                      <Toggle key={p.value} active={filters.purities.includes(p.value)} onClick={() => togglePurity(p.value)}>
                        {p.label}
                      </Toggle>
                    ))}
                  </div>
                </FilterGroup>

                <FilterGroup label="Price">
                  <div className="flex flex-col gap-1.5">
                    {priceBuckets.map((b) => (
                      <label key={b.value} className="flex cursor-pointer items-center gap-2.5 text-sm text-charcoal-soft">
                        <input
                          type="radio"
                          name="price"
                          checked={filters.price === b.value}
                          onChange={() => setFilters((f) => ({ ...f, price: b.value }))}
                          className="h-4 w-4 accent-burgundy"
                        />
                        {b.label}
                      </label>
                    ))}
                  </div>
                </FilterGroup>

                <FilterGroup label="Highlights">
                  <div className="flex flex-wrap gap-2">
                    <Toggle active={filters.discountOnly} onClick={() => setFilters((f) => ({ ...f, discountOnly: !f.discountOnly }))}>
                      On offer
                    </Toggle>
                    <Toggle active={filters.newOnly} onClick={() => setFilters((f) => ({ ...f, newOnly: !f.newOnly }))}>
                      New arrivals
                    </Toggle>
                    <Toggle active={filters.bestsellerOnly} onClick={() => setFilters((f) => ({ ...f, bestsellerOnly: !f.bestsellerOnly }))}>
                      Best sellers
                    </Toggle>
                  </div>
                </FilterGroup>
              </div>

              <div className="flex gap-3 border-t border-charcoal/10 px-5 py-4">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex-1 rounded-full border border-charcoal/20 py-3 text-sm font-medium text-charcoal-soft hover:border-burgundy hover:text-burgundy"
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  className="flex-1 rounded-full bg-burgundy py-3 text-sm font-semibold text-ivory hover:bg-burgundy-deep"
                >
                  Show {visible.length} {visible.length === 1 ? "piece" : "pieces"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterPill({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-burgundy/8 px-3 py-1 text-xs font-medium text-burgundy">
      {label}
      <button type="button" aria-label={`Remove ${label} filter`} onClick={onClear} className="hover:text-burgundy-deep">
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-charcoal/8 py-5 first:pt-0">
      <h3 className="mb-3 font-sans text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-charcoal-muted">{label}</h3>
      {children}
    </div>
  );
}

function Toggle({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-2 text-sm font-medium transition-all",
        active
          ? "border-burgundy bg-burgundy text-ivory"
          : "border-charcoal/15 text-charcoal-soft hover:border-burgundy hover:text-burgundy",
      )}
    >
      {children}
    </button>
  );
}
