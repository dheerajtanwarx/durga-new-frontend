import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

type Tone = "neutral" | "gold" | "blue" | "purple" | "green" | "burgundy";

const TONES: Record<Tone, string> = {
  neutral: "bg-ink/10 text-ink-soft",
  gold: "bg-gold/15 text-gold-deep",
  blue: "bg-blue-500/15 text-blue-600 dark:text-blue-300",
  purple: "bg-purple-500/15 text-purple-600 dark:text-purple-300",
  green: "bg-green-500/15 text-green-600 dark:text-green-400",
  burgundy: "bg-burgundy/10 text-burgundy dark:text-burgundy-soft",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const STATUS_TONE: Record<OrderStatus, Tone> = {
  pending: "gold",
  confirmed: "blue",
  shipped: "purple",
  delivered: "green",
  cancelled: "burgundy",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{status}</Badge>;
}
