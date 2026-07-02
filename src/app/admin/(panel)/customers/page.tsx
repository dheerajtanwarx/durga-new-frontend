"use client";

import { useState } from "react";
import { Users, Ban, CheckCircle2 } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { useCustomers, useCustomer, useBlockCustomer } from "@/lib/admin/queries";
import { DataTable, type Column } from "@/components/admin/ui/DataTable";
import { Badge, StatusBadge } from "@/components/admin/ui/Badge";
import { Button } from "@/components/admin/ui/Button";
import { Modal } from "@/components/admin/ui/Modal";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import { Skeleton } from "@/components/admin/ui/Skeleton";
import type { CustomerRow } from "@/lib/admin/types";

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function CustomersPage() {
  const { data: customers = [], isLoading } = useCustomers();
  const [openId, setOpenId] = useState<string | null>(null);

  const columns: Column<CustomerRow>[] = [
    {
      key: "name",
      header: "Customer",
      sortValue: (c) => c.name,
      render: (c) => (
        <div>
          <p className="font-medium text-ink">{c.name}</p>
          <p className="text-xs text-ink-muted">{c.email}</p>
        </div>
      ),
    },
    { key: "phone", header: "Phone", render: (c) => c.phone ?? "—" },
    { key: "orderCount", header: "Orders", align: "right", sortValue: (c) => c.orderCount, render: (c) => c.orderCount },
    {
      key: "totalSpent",
      header: "Spent",
      align: "right",
      sortValue: (c) => c.totalSpent,
      render: (c) => <span className="font-medium tabular-nums text-ink">{formatINR(c.totalSpent)}</span>,
    },
    {
      key: "status",
      header: "Status",
      align: "center",
      render: (c) => <Badge tone={c.blocked ? "burgundy" : "green"}>{c.blocked ? "Blocked" : "Active"}</Badge>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl text-ink lg:text-3xl">Customers</h1>
        <p className="mt-1 text-sm text-ink-muted">{customers.length} registered customers</p>
      </div>

      <DataTable
        columns={columns}
        rows={customers}
        getRowKey={(c) => c._id}
        loading={isLoading}
        searchable={(c) => `${c.name} ${c.email} ${c.phone ?? ""}`}
        searchPlaceholder="Search customers…"
        onRowClick={(c) => setOpenId(c._id)}
        empty={<EmptyState icon={<Users className="h-8 w-8" />} title="No customers yet" description="Registered customers will appear here." />}
      />

      <CustomerModal id={openId} onClose={() => setOpenId(null)} />
    </div>
  );
}

function CustomerModal({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { data: c, isLoading } = useCustomer(id);
  const block = useBlockCustomer();

  return (
    <Modal open={!!id} onClose={onClose} title={c?.name ?? "Customer"}>
      {isLoading || !c ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}</div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-ink">{c.email}</p>
              <p className="text-ink-muted">{c.phone ?? "No phone"}</p>
              <p className="mt-1 text-xs text-ink-muted">Joined {fmtDate(c.createdAt)}</p>
            </div>
            <Button
              variant={c.blocked ? "secondary" : "danger"}
              size="sm"
              loading={block.isPending}
              onClick={() => block.mutate({ id: c.id, blocked: !c.blocked })}
            >
              {c.blocked ? <><CheckCircle2 className="h-4 w-4" /> Unblock</> : <><Ban className="h-4 w-4" /> Block</>}
            </Button>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Order history ({c.orders.length})
            </p>
            {c.orders.length === 0 ? (
              <p className="text-sm text-ink-muted">No orders yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {c.orders.map((o) => (
                  <li key={o.orderId} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span className="text-ink">{o.orderId}</span>
                    <span className="text-ink-muted">{fmtDate(o.createdAt)}</span>
                    <span className="tabular-nums text-ink">{formatINR(o.total)}</span>
                    <StatusBadge status={o.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {c.addresses.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">Addresses</p>
              {c.addresses.map((a, i) => (
                <address key={i} className="not-italic leading-relaxed text-ink-soft">
                  {a.fullName} · {a.phone}<br />
                  {a.address1}{a.address2 ? `, ${a.address2}` : ""}, {a.city}, {a.state} - {a.pincode}
                </address>
              ))}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
