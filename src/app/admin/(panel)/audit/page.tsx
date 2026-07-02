"use client";

import { useState } from "react";
import { ScrollText } from "lucide-react";
import { useActivity } from "@/lib/admin/queries";
import { Card } from "@/components/admin/ui/Card";
import { Badge } from "@/components/admin/ui/Badge";
import { Skeleton } from "@/components/admin/ui/Skeleton";
import { EmptyState } from "@/components/admin/ui/EmptyState";

function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function ActivityPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useActivity(page);
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl text-ink lg:text-3xl">Activity Log</h1>
        <p className="mt-1 text-sm text-ink-muted">A record of recent admin actions.</p>
      </div>

      <Card className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-[0.06em] text-ink-muted">
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">Who</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 4 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                    ))}
                  </tr>
                ))
              ) : data && data.items.length ? (
                data.items.map((a) => (
                  <tr key={a._id}>
                    <td className="whitespace-nowrap px-4 py-3 text-ink-muted">{fmt(a.createdAt)}</td>
                    <td className="px-4 py-3 text-ink">{a.actorEmail}</td>
                    <td className="px-4 py-3"><Badge tone="neutral">{a.action}</Badge></td>
                    <td className="px-4 py-3 text-ink-soft">{a.targetId ?? "—"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-4 py-10">
                    <EmptyState icon={<ScrollText className="h-8 w-8" />} title="No activity yet" description="Admin actions will be recorded here." />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {data && data.total > data.pageSize && (
        <div className="flex items-center justify-between text-sm text-ink-muted">
          <span>{data.total} entries</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="rounded-lg border border-line px-3 py-1.5 text-ink hover:bg-elevated disabled:opacity-40">Prev</button>
            <span className="tabular-nums">{page} / {totalPages}</span>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="rounded-lg border border-line px-3 py-1.5 text-ink hover:bg-elevated disabled:opacity-40">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
