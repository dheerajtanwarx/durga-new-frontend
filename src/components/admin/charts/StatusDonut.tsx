"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { OrderStatus } from "@/lib/types";

const COLORS: Record<OrderStatus, string> = {
  pending: "#C8A165",
  confirmed: "#3B82F6",
  shipped: "#A855F7",
  delivered: "#22C55E",
  cancelled: "#6D1F32",
};

interface Slice {
  status: OrderStatus;
  count: number;
}

export function StatusDonut({ data }: { data: Slice[] }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  if (total === 0) return <p className="py-16 text-center text-sm text-ink-muted">No orders in range.</p>;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="count" nameKey="status" innerRadius={48} outerRadius={70} paddingAngle={2} stroke="none">
              {data.map((d) => (
                <Cell key={d.status} fill={COLORS[d.status]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: "rgb(var(--surface))", border: "1px solid rgb(var(--line))", borderRadius: 8, fontSize: 12 }}
              itemStyle={{ color: "rgb(var(--ink))", textTransform: "capitalize" }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl text-ink">{total}</span>
          <span className="text-xs text-ink-muted">orders</span>
        </div>
      </div>
      <ul className="grid flex-1 grid-cols-1 gap-2 text-sm">
        {data.map((d) => (
          <li key={d.status} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 capitalize text-ink-soft">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[d.status] }} />
              {d.status}
            </span>
            <span className="tabular-nums text-ink">{d.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
