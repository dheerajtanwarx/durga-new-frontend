"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Search, TrendingUp, X } from "lucide-react";
import type { Product } from "@/lib/products";
import { searchProductsClient } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import { easeLux } from "@/lib/motion";

const HISTORY_KEY = "durga-search-history";
const TRENDING = ["Necklaces", "Gold rings", "Silver hoops", "Mangalsutra", "Bangles", "Bridal"];

function readHistory(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  // Focus the field + load history whenever the overlay opens; lock body scroll.
  useEffect(() => {
    if (!open) return;
    setHistory(readHistory());
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Debounced instant search.
  const trimmed = query.trim();
  useEffect(() => {
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      const r = await searchProductsClient(trimmed, 6);
      setResults(r);
      setLoading(false);
    }, 250);
    return () => clearTimeout(t);
  }, [trimmed]);

  const persist = useCallback((term: string) => {
    const t = term.trim();
    if (!t) return;
    const next = [t, ...readHistory().filter((h) => h.toLowerCase() !== t.toLowerCase())].slice(0, 6);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    setHistory(next);
  }, []);

  const go = useCallback(
    (term: string) => {
      const t = term.trim();
      if (!t) return;
      persist(t);
      onClose();
      setQuery("");
      router.push(`/search?q=${encodeURIComponent(t)}`);
    },
    [persist, onClose, router],
  );

  const clearHistory = () => {
    localStorage.removeItem(HISTORY_KEY);
    setHistory([]);
  };

  const showSuggestions = trimmed.length < 2;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-charcoal/50 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.4, ease: easeLux }}
            className="relative mx-auto max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-b-3xl bg-ivory shadow-2xl sm:mt-4 sm:rounded-3xl"
            role="dialog"
            aria-modal="true"
            aria-label="Search products"
          >
            {/* Input row */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                go(query);
              }}
              className="flex items-center gap-3 border-b border-charcoal/10 px-5 py-4"
            >
              <Search className="h-5 w-5 shrink-0 text-charcoal-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search necklaces, rings, silver…"
                className="w-full bg-transparent font-sans text-base text-charcoal outline-none placeholder:text-charcoal-muted"
                aria-label="Search products"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={onClose}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-charcoal-muted hover:text-burgundy"
              >
                <X className="h-5 w-5" />
              </button>
            </form>

            <div className="max-h-[calc(85vh-4.5rem)] overflow-y-auto p-5">
              {showSuggestions ? (
                <div className="flex flex-col gap-6">
                  {history.length > 0 && (
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-charcoal-muted">
                          <Clock className="h-3.5 w-3.5" /> Recent
                        </span>
                        <button type="button" onClick={clearHistory} className="text-xs text-charcoal-muted hover:text-burgundy">
                          Clear
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {history.map((h) => (
                          <Chip key={h} label={h} onClick={() => go(h)} />
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <span className="mb-3 flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-charcoal-muted">
                      <TrendingUp className="h-3.5 w-3.5" /> Trending searches
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {TRENDING.map((t) => (
                        <Chip key={t} label={t} onClick={() => go(t)} />
                      ))}
                    </div>
                  </div>
                </div>
              ) : loading ? (
                <p className="py-8 text-center text-sm text-charcoal-muted">Searching…</p>
              ) : results.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="font-display text-xl text-charcoal">No matches for “{trimmed}”</p>
                  <p className="mt-2 text-sm text-charcoal-muted">Try a category, metal or piece name.</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {TRENDING.slice(0, 4).map((t) => (
                      <Chip key={t} label={t} onClick={() => go(t)} />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col">
                  <ResultList results={results} onNavigate={() => go(query)} onPick={persist} onClose={onClose} />
                  <button
                    type="button"
                    onClick={() => go(query)}
                    className="mt-2 rounded-xl bg-burgundy/5 py-3 text-center text-sm font-semibold text-burgundy transition-colors hover:bg-burgundy/10"
                  >
                    See all results for “{trimmed}”
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Chip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-charcoal/15 px-3.5 py-1.5 text-sm text-charcoal-soft transition-colors hover:border-burgundy hover:text-burgundy"
    >
      {label}
    </button>
  );
}

function ResultList({
  results,
  onPick,
  onClose,
}: {
  results: Product[];
  onNavigate: () => void;
  onPick: (term: string) => void;
  onClose: () => void;
}) {
  const list = useMemo(() => results, [results]);
  return (
    <ul className="flex flex-col">
      {list.map((p) => (
        <li key={p.slug}>
          <Link
            href={`/product/${p.slug}`}
            onClick={() => {
              onPick(p.name);
              onClose();
            }}
            className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-charcoal/5"
          >
            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-ivory-200">
              <Image src={p.image} alt="" fill sizes="56px" className="object-cover" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-base text-charcoal">{p.name}</span>
              <span className="block text-xs text-charcoal-muted">{p.category}</span>
            </span>
            <span className="shrink-0 font-sans text-sm font-semibold text-charcoal">{formatINR(p.price)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
