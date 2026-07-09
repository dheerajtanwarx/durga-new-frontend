"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatINR } from "@/lib/utils";
import { apiFetch, apiJSON } from "@/lib/api";
import { useSession } from "@/components/auth/SessionProvider";
import type { Address, OrderStatus } from "@/lib/types";

export interface AccountData {
  name: string;
  email: string;
  phone: string | null;
  addresses: Address[];
  orders: {
    orderId: string;
    total: number;
    status: OrderStatus;
    createdAt: string;
    items: { slug: string; name: string; qty: number }[];
  }[];
}

const EMPTY_ADDRESS: Address = {
  fullName: "", phone: "", address1: "", address2: "", landmark: "", pincode: "", city: "", state: "",
};

export function AccountView({ data }: { data: AccountData }) {
  const router = useRouter();
  const { refresh } = useSession();
  const [addresses, setAddresses] = useState<Address[]>(data.addresses);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Address>(EMPTY_ADDRESS);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const logout = async () => {
    await apiFetch("/api/auth/logout", { method: "POST" });
    // Reset the shared session so the cart/wishlist providers drop back to
    // guest mode and the navbar updates immediately.
    await refresh();
    router.replace("/");
    router.refresh();
  };

  const persist = async (next: Address[]) => {
    setSaving(true);
    setError(null);
    try {
      const res = await apiJSON("/api/account/addresses", "PUT", { addresses: next });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Could not save address");
      setAddresses(next);
      setAdding(false);
      setDraft(EMPTY_ADDRESS);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save address");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="eyebrow">My account</span>
          <h1 className="mt-2 font-display text-3xl text-charcoal">Hello, {data.name}</h1>
          <p className="text-sm text-charcoal-muted">{data.email}{data.phone ? ` · ${data.phone}` : ""}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="rounded-full border border-charcoal/20 px-5 py-2.5 text-sm font-medium text-charcoal-soft hover:border-burgundy hover:text-burgundy"
        >
          Sign out
        </button>
      </div>

      {/* Orders */}
      <section>
        <h2 className="mb-4 font-display text-2xl text-charcoal">Order history</h2>
        {data.orders.length === 0 ? (
          <div className="rounded-2xl border border-charcoal/10 bg-white p-8 text-center text-sm text-charcoal-muted">
            You haven’t placed any orders yet.{" "}
            <Link href="/shop" className="font-medium text-burgundy hover:text-burgundy-deep">Start shopping</Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {data.orders.map((o) => (
              <div key={o.orderId} className="rounded-2xl border border-charcoal/10 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-charcoal">{o.orderId}</p>
                    <p className="text-xs text-charcoal-muted">
                      {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-charcoal">{formatINR(o.total)}</p>
                    <p className="text-xs capitalize text-charcoal-muted">{o.status}</p>
                  </div>
                </div>
                <p className="mt-2 truncate text-sm text-charcoal-soft">
                  {o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}
                </p>
                <p className="mt-1 text-[0.7rem] text-charcoal-muted">
                  🔒 Price locked at {formatINR(o.total)} on{" "}
                  {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Addresses */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl text-charcoal">Saved addresses</h2>
          {!adding && (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="text-sm font-medium text-burgundy hover:text-burgundy-deep"
            >
              + Add address
            </button>
          )}
        </div>

        {error && <p role="alert" className="mb-3 rounded-lg bg-burgundy/10 px-3 py-2 text-sm text-burgundy">{error}</p>}

        <div className="grid gap-3 sm:grid-cols-2">
          {addresses.map((a, idx) => (
            <div key={idx} className="rounded-2xl border border-charcoal/10 bg-white p-5 text-sm">
              <p className="font-medium text-charcoal">{a.fullName}</p>
              <p className="mt-1 leading-relaxed text-charcoal-soft">
                {a.phone}<br />
                {a.address1}{a.address2 ? `, ${a.address2}` : ""}<br />
                {a.city}, {a.state} - {a.pincode}
              </p>
              <button
                type="button"
                disabled={saving}
                onClick={() => persist(addresses.filter((_, i) => i !== idx))}
                className="mt-3 text-xs font-medium text-charcoal-muted hover:text-burgundy"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {adding && (
          <div className="mt-4 rounded-2xl border border-charcoal/10 bg-white p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <AddrInput label="Full name" value={draft.fullName} onChange={(x) => setDraft({ ...draft, fullName: x })} />
              <AddrInput label="Mobile" value={draft.phone} onChange={(x) => setDraft({ ...draft, phone: x })} />
              <AddrInput label="Address" value={draft.address1} onChange={(x) => setDraft({ ...draft, address1: x })} className="sm:col-span-2" />
              <AddrInput label="Area / Street" value={draft.address2 ?? ""} onChange={(x) => setDraft({ ...draft, address2: x })} className="sm:col-span-2" />
              <AddrInput label="Pincode" value={draft.pincode} onChange={(x) => setDraft({ ...draft, pincode: x })} />
              <AddrInput label="City" value={draft.city} onChange={(x) => setDraft({ ...draft, city: x })} />
              <AddrInput label="State" value={draft.state} onChange={(x) => setDraft({ ...draft, state: x })} />
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => persist([...addresses, draft])}
                className="rounded-full bg-burgundy px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-burgundy-deep disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save address"}
              </button>
              <button
                type="button"
                onClick={() => { setAdding(false); setDraft(EMPTY_ADDRESS); setError(null); }}
                className="rounded-full border border-charcoal/20 px-5 py-2.5 text-sm font-medium text-charcoal-soft hover:border-charcoal/40"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function AddrInput({
  label, value, onChange, className,
}: {
  label: string; value: string; onChange: (v: string) => void; className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 text-sm ${className ?? ""}`}>
      <span className="font-medium text-charcoal-soft">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-xl border border-charcoal/15 px-3 text-sm text-charcoal outline-none focus:border-burgundy"
      />
    </label>
  );
}
