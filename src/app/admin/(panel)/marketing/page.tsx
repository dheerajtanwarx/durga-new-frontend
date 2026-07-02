"use client";

import { useState } from "react";
import { Ticket, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { CouponsPanel } from "./CouponsPanel";
import { BannersPanel } from "./BannersPanel";

type Tab = "coupons" | "banners";

const TABS: { id: Tab; label: string; icon: typeof Ticket }[] = [
  { id: "coupons", label: "Coupons", icon: Ticket },
  { id: "banners", label: "Homepage banners", icon: ImageIcon },
];

export default function MarketingPage() {
  const [tab, setTab] = useState<Tab>("coupons");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl text-ink lg:text-3xl">Marketing</h1>
        <p className="mt-1 text-sm text-ink-muted">Coupons and homepage merchandising for your store.</p>
      </div>

      <div className="flex gap-1 border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "relative flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors",
              tab === t.id ? "text-burgundy dark:text-gold" : "text-ink-muted hover:text-ink",
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
            {tab === t.id && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-burgundy dark:bg-gold" />}
          </button>
        ))}
      </div>

      {tab === "coupons" ? <CouponsPanel /> : <BannersPanel />}
    </div>
  );
}
