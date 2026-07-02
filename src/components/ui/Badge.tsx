import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  tone?: "burgundy" | "gold" | "ivory";
  className?: string;
}

const tones = {
  burgundy: "bg-burgundy text-ivory",
  gold: "bg-gold text-charcoal",
  ivory: "border border-charcoal/10 bg-ivory/90 text-charcoal backdrop-blur",
};

export function Badge({ children, tone = "burgundy", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 font-sans text-[0.6rem] font-semibold uppercase tracking-[0.14em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
