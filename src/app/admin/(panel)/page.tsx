"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, IndianRupee, Package, ShoppingBag, TrendingUp, Users } from "lucide-react";
import { formatINR, cn } from "@/lib/utils";
import { useOverview, useActivity } from "@/lib/admin/queries";
import { useAuthStore } from "@/lib/admin/auth-store";
import { StatCard } from "@/components/admin/ui/StatCard";
import { Card, CardHeader } from "@/components/admin/ui/Card";
import { Skeleton } from "@/components/admin/ui/Skeleton";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import { RevenueChart } from "@/components/admin/charts/RevenueChart";
import { StatusDonut } from "@/components/admin/charts/StatusDonut";

const RANGES = [
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
  { key: "12m", label: "12 months" },
] as const;

function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function AdminDashboard() {
  const user = useAuthStore((s) => s.user);
  const [range, setRange] = useState<(typeof RANGES)[number]["key"]>("30d");
  const { data, isLoading } = useOverview(range);
  const { data: activity } = useActivity(1);

  const k = data?.kpis;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl text-ink lg:text-3xl">
            Welcome back, {user?.name?.split(" ")[0] ?? "Admin"}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">Here&apos;s how the store is performing.</p>
        </div>
        <div className="flex rounded-lg border border-line bg-surface p-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                range === r.key ? "bg-burgundy text-ivory" : "text-ink-soft hover:text-ink",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Revenue" value={formatINR(k?.revenue.value ?? 0)} trend={k?.revenue.trend} icon={<IndianRupee className="h-4 w-4" />} loading={isLoading} index={0} />
        <StatCard label="Orders" value={String(k?.orders.value ?? 0)} trend={k?.orders.trend} icon={<ShoppingBag className="h-4 w-4" />} loading={isLoading} index={1} />
        <StatCard label="Avg. order value" value={formatINR(k?.aov.value ?? 0)} trend={k?.aov.trend} icon={<TrendingUp className="h-4 w-4" />} loading={isLoading} index={2} />
        <StatCard label="New customers" value={String(k?.customers.value ?? 0)} trend={k?.customers.trend} icon={<Users className="h-4 w-4" />} loading={isLoading} index={3} />
      </div>

      {/* Revenue + status */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Revenue" />
          {isLoading ? <Skeleton className="h-[280px] w-full" /> : <RevenueChart data={data?.timeSeries ?? []} />}
          <p className="mt-2 text-xs text-ink-muted">{data?.note}</p>
        </Card>
        <Card>
          <CardHeader title="Order status" />
          {isLoading ? <Skeleton className="mx-auto h-40 w-40 rounded-full" /> : <StatusDonut data={data?.statusBreakdown ?? []} />}
        </Card>
      </div>

      {/* Top products + low stock */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Top-selling products" action={<Link href="/admin/products" className="text-sm font-medium text-burgundy hover:text-burgundy-deep">View all</Link>} />
          {isLoading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : data?.topProducts.length ? (
            <ul className="divide-y divide-line">
              {data.topProducts.map((p) => (
                <li key={p._id} className="flex items-center gap-3 py-2.5">
                  <div className="relative h-10 w-9 shrink-0 overflow-hidden rounded-md bg-elevated">
                    {p.image && <Image src={p.image} alt="" fill sizes="36px" className="object-cover" />}
                  </div>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{p.name}</span>
                  <span className="text-sm text-ink-muted">{p.units} sold</span>
                  <span className="w-24 text-right text-sm font-medium tabular-nums text-ink">{formatINR(p.revenue)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No sales yet" description="Top products appear once orders are confirmed." />
          )}
        </Card>

        <Card>
          <CardHeader
            title="Low stock"
            action={<span className="flex items-center gap-1 text-xs text-burgundy"><AlertTriangle className="h-3.5 w-3.5" />{data?.lowStock.length ?? 0}</span>}
          />
          {isLoading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : data?.lowStock.length ? (
            <ul className="divide-y divide-line">
              {data.lowStock.map((p) => (
                <li key={p.slug} className="flex items-center justify-between gap-2 py-2.5">
                  <Link href={`/admin/products/${p.slug}/edit`} className="min-w-0 flex-1 truncate text-sm text-ink-soft hover:text-burgundy">
                    {p.name}
                  </Link>
                  <span className="rounded-full bg-burgundy/10 px-2 py-0.5 text-xs font-semibold text-burgundy dark:text-burgundy-soft">
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="All stocked" description="No products below their threshold." />
          )}
        </Card>
      </div>

      {/* Recent activity */}
      <Card>
        <CardHeader title="Recent activity" action={<Link href="/admin/audit" className="text-sm font-medium text-burgundy hover:text-burgundy-deep">View log</Link>} />
        {!activity ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
        ) : activity.items.length ? (
          <ul className="divide-y divide-line">
            {activity.items.slice(0, 8).map((a) => (
              <li key={a._id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-medium text-ink">{a.actorEmail}</span>
                  <span className="text-ink-muted"> · {a.action}</span>
                  {a.targetId && <span className="text-ink-muted"> ({a.targetId})</span>}
                </span>
                <span className="shrink-0 text-xs text-ink-muted">{timeAgo(a.createdAt)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="No activity yet" description="Admin actions will be recorded here." />
        )}
      </Card>
    </div>
  );
}
