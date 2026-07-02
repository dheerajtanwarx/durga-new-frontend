"use client";

import { useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { formatINR, cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api";
import { useOverview } from "@/lib/admin/queries";
import { toast } from "@/lib/admin/toast-store";
import { StatCard } from "@/components/admin/ui/StatCard";
import { Card, CardHeader } from "@/components/admin/ui/Card";
import { Button } from "@/components/admin/ui/Button";
import { Skeleton } from "@/components/admin/ui/Skeleton";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import { RevenueChart } from "@/components/admin/charts/RevenueChart";

const RANGES = [
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
  { key: "12m", label: "12 months" },
] as const;

export default function ReportsPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]["key"]>("30d");
  const { data, isLoading } = useOverview(range);
  const [exporting, setExporting] = useState(false);
  const k = data?.kpis;

  const exportCsv = async () => {
    setExporting(true);
    try {
      const res = await apiFetch("/api/admin/reports/orders.csv");
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Orders exported");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Export failed");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl text-ink lg:text-3xl">Reports</h1>
          <p className="mt-1 text-sm text-ink-muted">Sales performance and exports.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-lg border border-line bg-surface p-1">
            {RANGES.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={cn("rounded-md px-3 py-1.5 text-xs font-medium transition-colors", range === r.key ? "bg-burgundy text-ivory" : "text-ink-soft hover:text-ink")}
              >
                {r.label}
              </button>
            ))}
          </div>
          <Button variant="secondary" loading={exporting} onClick={exportCsv}>
            <Download className="h-4 w-4" /> Export orders CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Revenue" value={formatINR(k?.revenue.value ?? 0)} trend={k?.revenue.trend} loading={isLoading} index={0} />
        <StatCard label="Orders" value={String(k?.orders.value ?? 0)} trend={k?.orders.trend} loading={isLoading} index={1} />
        <StatCard label="Avg. order value" value={formatINR(k?.aov.value ?? 0)} trend={k?.aov.trend} loading={isLoading} index={2} />
        <StatCard label="New customers" value={String(k?.customers.value ?? 0)} trend={k?.customers.trend} loading={isLoading} index={3} />
      </div>

      <Card>
        <CardHeader title="Revenue over time" />
        {isLoading ? <Skeleton className="h-[280px] w-full" /> : <RevenueChart data={data?.timeSeries ?? []} />}
      </Card>

      <Card>
        <CardHeader title="Top products" />
        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
        ) : data?.topProducts.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-[0.06em] text-ink-muted">
                  <th className="py-2 pr-4 font-medium">Product</th>
                  <th className="py-2 pr-4 text-right font-medium">Units</th>
                  <th className="py-2 text-right font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.topProducts.map((p) => (
                  <tr key={p._id}>
                    <td className="py-2.5 pr-4 text-ink">{p.name}</td>
                    <td className="py-2.5 pr-4 text-right tabular-nums text-ink-soft">{p.units}</td>
                    <td className="py-2.5 text-right font-medium tabular-nums text-ink">{formatINR(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={<FileSpreadsheet className="h-8 w-8" />} title="No sales in range" description="Try a wider date range." />
        )}
      </Card>
    </div>
  );
}
