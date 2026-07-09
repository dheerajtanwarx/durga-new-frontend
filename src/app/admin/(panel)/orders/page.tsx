"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { formatINR, cn } from "@/lib/utils";
import { useOrders, useUpdateOrderStatus } from "@/lib/admin/queries";
import { DataTable, type Column } from "@/components/admin/ui/DataTable";
import { StatusBadge } from "@/components/admin/ui/Badge";
import { Modal } from "@/components/admin/ui/Modal";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import type { AdminOrder } from "@/lib/admin/types";
import type { OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const FILTERS = ["all", ...STATUSES] as const;

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminOrdersPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const { data: orders = [], isLoading } = useOrders(filter === "all" ? undefined : filter);
  const update = useUpdateOrderStatus();
  const [active, setActive] = useState<AdminOrder | null>(null);

  const columns: Column<AdminOrder>[] = [
    { key: "orderId", header: "Order", sortValue: (o) => o.orderId, render: (o) => <span className="font-medium text-ink">{o.orderId}</span> },
    { key: "customer", header: "Customer", sortValue: (o) => o.contact.name, render: (o) => o.contact.name },
    { key: "date", header: "Date", sortValue: (o) => o.createdAt, render: (o) => <span className="text-ink-muted">{fmtDate(o.createdAt)}</span> },
    { key: "total", header: "Total", align: "right", sortValue: (o) => o.total, render: (o) => <span className="font-medium tabular-nums text-ink">{formatINR(o.total)}</span> },
    { key: "status", header: "Status", align: "center", sortValue: (o) => o.status, render: (o) => <StatusBadge status={o.status} /> },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl text-ink lg:text-3xl">Orders</h1>

      <DataTable
        columns={columns}
        rows={orders}
        getRowKey={(o) => o.orderId}
        loading={isLoading}
        searchable={(o) => `${o.orderId} ${o.contact.name} ${o.contact.phone}`}
        searchPlaceholder="Search orders…"
        onRowClick={setActive}
        toolbar={
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors",
                  filter === f ? "bg-burgundy text-ivory" : "border border-line text-ink-soft hover:bg-elevated",
                )}
              >
                {f}
              </button>
            ))}
          </div>
        }
        empty={<EmptyState icon={<ShoppingBag className="h-8 w-8" />} title="No orders here" description="Orders will appear as customers check out." />}
      />

      <Modal open={!!active} onClose={() => setActive(null)} title={active?.orderId ?? "Order"}>
        {active && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <StatusBadge status={active.status} />
              <span className="text-xs text-ink-muted">{fmtDate(active.createdAt)}</span>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Items</p>
              <ul className="space-y-1.5">
                {active.items.map((i) => (
                  <li key={i.slug} className="flex justify-between gap-3">
                    <span className="text-ink-soft">{i.name} × {i.qty}</span>
                    <span className="tabular-nums text-ink">{formatINR(i.lineTotal)}</span>
                  </li>
                ))}
                <li className="mt-1 flex justify-between border-t border-line pt-1.5 font-semibold text-ink">
                  <span>Total</span>
                  <span className="tabular-nums">{formatINR(active.total)}</span>
                </li>
              </ul>
              <p className="mt-2 text-xs text-ink-muted">Payment: {active.payment === "cod" ? "Cash on Delivery" : "Online"}</p>
              {active.items.some((i) => i.rateSnapshot != null) && (
                <div className="mt-3 rounded-lg border border-line bg-elevated px-3 py-2 text-xs text-ink-soft">
                  <p className="font-medium text-ink">🔒 Price locked at checkout</p>
                  <ul className="mt-1 space-y-0.5">
                    {active.items
                      .filter((i) => i.rateSnapshot != null)
                      .map((i) => (
                        <li key={i.slug} className="tabular-nums">
                          {i.name}: {i.metal} {i.purity}
                          {i.metal === "Silver" ? "" : "K"} · {i.weightSnapshot}g @ {formatINR(i.rateSnapshot!)}/g (24K)
                          {i.makingSnapshot != null ? ` + ${formatINR(i.makingSnapshot)} making` : ""} = {formatINR(i.unitPriceLocked ?? i.price)}
                        </li>
                      ))}
                  </ul>
                  <p className="mt-1 text-ink-muted">
                    Based on the metal rate on {fmtDate(active.createdAt)} — unaffected by later rate changes.
                  </p>
                </div>
              )}
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Deliver to</p>
              <address className="not-italic leading-relaxed text-ink-soft">
                {active.address.fullName}<br />
                {active.contact.phone}{active.contact.email ? ` · ${active.contact.email}` : ""}<br />
                {active.address.address1}{active.address.address2 ? `, ${active.address.address2}` : ""}
                {active.address.landmark ? `, near ${active.address.landmark}` : ""}<br />
                {active.address.city}, {active.address.state} - {active.address.pincode}
              </address>
            </div>

            <div className="flex items-center gap-3 border-t border-line pt-4">
              <label className="text-sm font-medium text-ink-soft">Status</label>
              <select
                value={active.status}
                disabled={update.isPending}
                onChange={(e) => {
                  const status = e.target.value as OrderStatus;
                  update.mutate({ orderId: active.orderId, status });
                  setActive({ ...active, status });
                }}
                className="h-10 rounded-lg border border-line bg-app px-3 text-sm capitalize text-ink outline-none focus:border-burgundy"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s} className="capitalize">{s}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
