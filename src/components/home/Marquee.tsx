import { BadgeCheck, Gem, RefreshCw, Truck } from "lucide-react";

const items = [
  { icon: BadgeCheck, label: "BIS Hallmarked Gold" },
  { icon: RefreshCw, label: "Lifetime Exchange" },
  { icon: Truck, label: "Free Insured Shipping" },
  { icon: Gem, label: "100% Certified" },
];

/** Slim assurance strip beneath the hero. */
export function Marquee() {
  return (
    <div className="border-b border-charcoal/10 bg-white">
      <div className="container-lux grid grid-cols-2 gap-y-4 py-5 md:grid-cols-4">
        {items.map(({ icon: Icon, label }) => (
          <div key={label} className="flex items-center justify-center gap-2.5">
            <Icon className="h-4 w-4 shrink-0 text-gold-deep" />
            <span className="font-sans text-[0.72rem] font-medium uppercase tracking-[0.12em] text-charcoal-soft sm:text-[0.78rem]">
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
