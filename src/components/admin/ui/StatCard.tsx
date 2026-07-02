"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "./Skeleton";

interface StatCardProps {
  label: string;
  value: string;
  trend?: number | null;
  icon?: React.ReactNode;
  loading?: boolean;
  index?: number;
}

export function StatCard({ label, value, trend, icon, loading, index = 0 }: StatCardProps) {
  const up = (trend ?? 0) >= 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-line bg-surface p-5"
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-[0.08em] text-ink-muted">{label}</p>
        {icon && <span className="text-gold-deep">{icon}</span>}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-24" />
      ) : (
        <p className="mt-2 font-display text-2xl text-ink tabular-nums">{value}</p>
      )}
      {trend !== null && trend !== undefined && !loading && (
        <div
          className={cn(
            "mt-2 inline-flex items-center gap-1 text-xs font-medium",
            up ? "text-green-600 dark:text-green-400" : "text-burgundy dark:text-burgundy-soft",
          )}
        >
          {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
          {Math.abs(trend)}%
          <span className="text-ink-muted">vs prev</span>
        </div>
      )}
    </motion.div>
  );
}
