"use client";

import { useEffect, useState } from "react";
import { Coins, Info, RotateCcw } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { useRates, useSetRate, useSetKaratRate } from "@/lib/admin/queries";
import { Card } from "@/components/admin/ui/Card";
import { Button } from "@/components/admin/ui/Button";
import { Skeleton } from "@/components/admin/ui/Skeleton";
import type { RateInfo } from "@/lib/admin/types";

/** Conventional karat → share of pure metal, mirrored from backend pricing. */
const PURITY_FACTORS: Record<number, number> = {
  24: 1,
  22: 0.9167,
  18: 0.75,
  14: 0.5833,
  925: 0.925,
};

/** The lower purities each metal can carry a market-quoted override for. */
type KaratTier = { purity: number; label: string; sub: string };

const METALS: {
  key: "gold" | "silver";
  label: string;
  hint: string;
  baseLabel: string;
  tiers: KaratTier[];
}[] = [
  {
    key: "gold",
    label: "Gold",
    hint: "24K (999) rate per gram",
    baseLabel: "24K (999) · base",
    tiers: [
      { purity: 22, label: "22K", sub: "916 Hallmark" },
      { purity: 18, label: "18K", sub: "750 Hallmark" },
      { purity: 14, label: "14K", sub: "585 Hallmark" },
    ],
  },
  {
    key: "silver",
    label: "Silver",
    hint: "Pure silver rate per gram",
    baseLabel: "Pure (999) · base",
    tiers: [{ purity: 925, label: "925", sub: "Sterling Silver" }],
  },
];

function fmtWhen(iso: string | null) {
  if (!iso) return "not set yet";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export default function MetalRatesPage() {
  const { data: rates, isLoading } = useRates();
  const setRate = useSetRate();
  const setKaratRate = useSetKaratRate();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl text-ink lg:text-3xl">Metal Rates</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Enter today&apos;s base rate per gram. Lower carats price automatically from it —
          or pin a market-quoted rate per carat below. Prices are computed from these rates,
          never stored.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-line bg-elevated px-4 py-3 text-sm text-ink-soft">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" />
        <p>
          Prices update everywhere the moment you save — product pages, carts and new
          checkouts. Orders already placed keep their locked-in price. Each lower carat
          defaults to the base rate × its purity factor; set a value to override it, or reset
          to fall back to auto.
        </p>
      </div>

      {isLoading || !rates ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {METALS.map((m) => (
            <RateCard
              key={m.key}
              meta={m}
              info={rates[m.key]}
              savingBase={setRate.isPending}
              savingKarat={setKaratRate.isPending}
              onSaveBase={(rate24k) => setRate.mutate({ metal: m.key, rate24k })}
              onSaveKarat={(purity, rate) =>
                setKaratRate.mutate({ metal: m.key, purity, rate })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function RateCard({
  meta, info, savingBase, savingKarat, onSaveBase, onSaveKarat,
}: {
  meta: (typeof METALS)[number];
  info: RateInfo;
  savingBase: boolean;
  savingKarat: boolean;
  onSaveBase: (rate24k: number) => void;
  onSaveKarat: (purity: number, rate: number | null) => void;
}) {
  const [value, setValue] = useState(String(info.rate24k));

  // Keep the field in sync when a save refreshes the underlying rate.
  useEffect(() => {
    setValue(String(info.rate24k));
  }, [info.rate24k]);

  const parsed = Number(value);
  const valid = Number.isFinite(parsed) && parsed > 0;
  const changed = valid && parsed !== info.rate24k;

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-burgundy/10 text-burgundy">
          <Coins className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-lg text-ink">{meta.label}</h2>
          <p className="text-xs text-ink-muted">{meta.hint}</p>
        </div>
      </div>

      <div>
        <p className="text-3xl font-semibold tabular-nums text-ink">
          {formatINR(info.rate24k)}
          <span className="ml-1 text-sm font-normal text-ink-muted">/g</span>
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          Updated {fmtWhen(info.updatedAt)}
          {info.source === "api" ? " · from API" : ""}
        </p>
      </div>

      <form
        className="flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid && changed) onSaveBase(parsed);
        }}
      >
        <label className="flex flex-1 flex-col gap-1.5 text-sm">
          <span className="font-medium text-ink-soft">Base rate (₹ / gram) · {meta.baseLabel}</span>
          <input
            type="number"
            step="any"
            min="0"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="h-11 rounded-xl border border-line bg-app px-3 text-sm text-ink outline-none focus:border-burgundy"
          />
        </label>
        <Button type="submit" loading={savingBase} disabled={!valid || !changed} className="h-11">
          Save
        </Button>
      </form>

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
          Lower carats — ₹ / gram
        </p>
        {meta.tiers.map((tier) => (
          <KaratRow
            key={tier.purity}
            tier={tier}
            base={info.rate24k}
            override={(info.karatRates as Record<number, number> | undefined)?.[tier.purity]}
            saving={savingKarat}
            onSave={(rate) => onSaveKarat(tier.purity, rate)}
          />
        ))}
      </div>
    </Card>
  );
}

function KaratRow({
  tier, base, override, saving, onSave,
}: {
  tier: KaratTier;
  base: number;
  override?: number;
  saving: boolean;
  onSave: (rate: number | null) => void;
}) {
  const derived = Math.round(base * (PURITY_FACTORS[tier.purity] ?? 1));
  const hasOverride = typeof override === "number" && override > 0;
  const [value, setValue] = useState(hasOverride ? String(override) : "");

  // Re-sync when the stored override changes (after a save/clear or base change).
  useEffect(() => {
    setValue(hasOverride ? String(override) : "");
  }, [override, hasOverride]);

  const parsed = Number(value);
  const filled = value.trim() !== "";
  const valid = filled && Number.isFinite(parsed) && parsed > 0;
  // Enable Save when the entered value differs from what's already stored.
  const changed = valid && (!hasOverride || parsed !== override);
  const effective = hasOverride ? override! : derived;

  return (
    <div className="flex items-center gap-2">
      <div className="w-20 shrink-0">
        <p className="text-sm font-medium text-ink">{tier.label}</p>
        <p className="text-[11px] text-ink-muted">{tier.sub}</p>
      </div>

      <div className="flex flex-1 items-center gap-2">
        <input
          type="number"
          step="any"
          min="0"
          value={value}
          placeholder={String(derived)}
          onChange={(e) => setValue(e.target.value)}
          className="h-9 w-full rounded-lg border border-line bg-app px-2.5 text-sm text-ink outline-none focus:border-burgundy"
        />
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
            hasOverride
              ? "bg-burgundy/10 text-burgundy"
              : "bg-elevated text-ink-muted"
          }`}
          title={
            hasOverride
              ? "Custom market rate"
              : `Auto: ${formatINR(base)} × ${(PURITY_FACTORS[tier.purity] ?? 1).toFixed(4)}`
          }
        >
          {hasOverride ? "custom" : "auto"} · {formatINR(effective)}
        </span>
      </div>

      <Button
        type="button"
        size="sm"
        loading={saving}
        disabled={!changed}
        onClick={() => valid && onSave(parsed)}
        className="h-9"
      >
        Save
      </Button>
      {hasOverride && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={saving}
          onClick={() => onSave(null)}
          className="h-9 px-2"
          title="Reset to auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}
