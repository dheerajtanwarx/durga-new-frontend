"use client";

import { useState } from "react";
import { Ticket, Plus, Trash2, Pencil } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { useCoupons, useSaveCoupon, useDeleteCoupon } from "@/lib/admin/queries";
import { Card } from "@/components/admin/ui/Card";
import { Badge } from "@/components/admin/ui/Badge";
import { Button } from "@/components/admin/ui/Button";
import { Modal } from "@/components/admin/ui/Modal";
import { Skeleton } from "@/components/admin/ui/Skeleton";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import type { Coupon } from "@/lib/admin/types";

interface FormState {
  code: string;
  type: "percent" | "flat";
  value: string;
  minOrder: string;
  usageLimit: string;
  expiresAt: string;
  active: boolean;
}

const BLANK: FormState = { code: "", type: "percent", value: "", minOrder: "", usageLimit: "", expiresAt: "", active: true };

function toForm(c: Coupon): FormState {
  return {
    code: c.code,
    type: c.type,
    value: String(c.value),
    minOrder: c.minOrder != null ? String(c.minOrder) : "",
    usageLimit: c.usageLimit != null ? String(c.usageLimit) : "",
    expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : "",
    active: c.active,
  };
}

export function CouponsPanel() {
  const { data: coupons = [], isLoading } = useCoupons();
  const save = useSaveCoupon();
  const del = useDeleteCoupon();
  const [editing, setEditing] = useState<Coupon | "new" | null>(null);
  const [form, setForm] = useState<FormState>(BLANK);
  const [error, setError] = useState<string | null>(null);

  const open = (c: Coupon | "new") => {
    setError(null);
    setForm(c === "new" ? BLANK : toForm(c));
    setEditing(c);
  };

  const submit = async () => {
    setError(null);
    const body: Record<string, unknown> = {
      code: form.code.trim(),
      type: form.type,
      value: Number(form.value),
      active: form.active,
      minOrder: form.minOrder ? Number(form.minOrder) : undefined,
      usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
    };
    try {
      await save.mutateAsync({ id: editing && editing !== "new" ? editing._id : undefined, body });
      setEditing(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-muted">Discount codes customers can redeem at checkout.</p>
        <Button onClick={() => open("new")}>
          <Plus className="h-4 w-4" /> New coupon
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}</div>
      ) : coupons.length === 0 ? (
        <Card><EmptyState icon={<Ticket className="h-8 w-8" />} title="No coupons yet" description="Create a discount code to boost sales." /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coupons.map((c) => {
            const expired = c.expiresAt && new Date(c.expiresAt) < new Date();
            return (
              <Card key={c._id} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-display text-lg tracking-wide text-ink">{c.code}</span>
                  <Badge tone={!c.active ? "neutral" : expired ? "burgundy" : "green"}>
                    {!c.active ? "Inactive" : expired ? "Expired" : "Active"}
                  </Badge>
                </div>
                <p className="text-2xl font-semibold text-burgundy dark:text-gold">
                  {c.type === "percent" ? `${c.value}% off` : `${formatINR(c.value)} off`}
                </p>
                <div className="text-xs text-ink-muted">
                  {c.minOrder ? <p>Min order {formatINR(c.minOrder)}</p> : null}
                  <p>Used {c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""} times</p>
                  {c.expiresAt && <p>Expires {new Date(c.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>}
                </div>
                <div className="mt-auto flex gap-2 border-t border-line pt-3">
                  <Button variant="secondary" size="sm" onClick={() => open(c)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
                  <Button variant="danger" size="sm" onClick={() => del.mutate(c._id)}><Trash2 className="h-3.5 w-3.5" /> Delete</Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "New coupon" : "Edit coupon"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
            <Button loading={save.isPending} onClick={submit}>Save</Button>
          </>
        }
      >
        <div className="space-y-4">
          {error && <p className="rounded-lg bg-burgundy/10 px-3 py-2 text-sm text-burgundy">{error}</p>}
          <Field label="Code">
            <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="DIWALI20" className={inputCls} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "percent" | "flat" })} className={inputCls}>
                <option value="percent">Percent %</option>
                <option value="flat">Flat ₹</option>
              </select>
            </Field>
            <Field label={form.type === "percent" ? "Value (%)" : "Value (₹)"}>
              <input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Min order (₹, optional)">
              <input type="number" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Usage limit (optional)">
              <input type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} className={inputCls} />
            </Field>
          </div>
          <Field label="Expires (optional)">
            <input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className={inputCls} />
          </Field>
          <label className="flex items-center gap-2 text-sm text-ink-soft">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 accent-burgundy" />
            Active
          </label>
        </div>
      </Modal>
    </div>
  );
}

const inputCls = "h-10 w-full rounded-lg border border-line bg-app px-3 text-sm text-ink outline-none focus:border-burgundy";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink-soft">{label}</span>
      {children}
    </label>
  );
}
