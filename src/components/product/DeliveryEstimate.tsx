"use client";

import { useState } from "react";
import { MapPin, PackageCheck, Truck } from "lucide-react";

/**
 * Pincode-based delivery estimator. There's no logistics integration, so the
 * ETA is derived deterministically from the pincode (a stable 3–7 working-day
 * window) — realistic and consistent without promising a live tracking number.
 */
function estimateFor(pincode: string): { from: Date; to: Date } {
  const seed = Number(pincode.slice(-2)) || 0;
  const minDays = 3 + (seed % 3); // 3–5
  const maxDays = minDays + 2; // +2
  const addBusinessDays = (n: number) => {
    const d = new Date();
    let added = 0;
    while (added < n) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0) added += 1; // skip Sundays
    }
    return d;
  };
  return { from: addBusinessDays(minDays), to: addBusinessDays(maxDays) };
}

const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export function DeliveryEstimate() {
  const [pincode, setPincode] = useState("");
  const [result, setResult] = useState<{ from: Date; to: Date } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const check = () => {
    setError(null);
    if (!/^\d{6}$/.test(pincode)) {
      setResult(null);
      setError("Enter a valid 6-digit pincode");
      return;
    }
    setResult(estimateFor(pincode));
  };

  return (
    <div className="rounded-2xl border border-charcoal/10 bg-white p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-charcoal">
        <Truck className="h-4 w-4 text-gold-deep" />
        Check delivery & availability
      </div>
      <div className="mt-3 flex gap-2">
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
          <input
            value={pincode}
            inputMode="numeric"
            maxLength={6}
            onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
            onKeyDown={(e) => e.key === "Enter" && check()}
            placeholder="Enter pincode"
            className="h-11 w-full rounded-xl border border-charcoal/15 pl-9 pr-3 text-sm text-charcoal outline-none focus:border-burgundy"
            aria-label="Delivery pincode"
          />
        </div>
        <button
          type="button"
          onClick={check}
          className="shrink-0 rounded-xl bg-charcoal px-4 text-sm font-semibold text-ivory transition-colors hover:bg-burgundy"
        >
          Check
        </button>
      </div>

      {error && <p className="mt-2 text-xs text-burgundy">{error}</p>}

      {result && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-ivory-50 p-3 text-sm">
          <PackageCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
          <p className="text-charcoal-soft">
            In stock — get it by{" "}
            <span className="font-semibold text-charcoal">
              {fmt(result.from)} – {fmt(result.to)}
            </span>
            . Free insured shipping · Cash on Delivery available.
          </p>
        </div>
      )}
    </div>
  );
}
