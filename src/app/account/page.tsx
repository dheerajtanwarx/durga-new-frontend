"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { AccountView, type AccountData } from "@/components/account/AccountView";

export default function AccountPage() {
  const router = useRouter();
  const [data, setData] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const meRes = await apiFetch("/api/auth/me");
        const { user } = await meRes.json();
        if (!user) {
          router.replace("/account/login?returnTo=%2Faccount");
          return;
        }
        const ordersRes = await apiFetch("/api/account/orders");
        const { orders } = ordersRes.ok ? await ordersRes.json() : { orders: [] };
        if (!active) return;
        setData({
          name: user.name,
          email: user.email,
          phone: user.phone ?? null,
          addresses: user.addresses ?? [],
          orders: (orders ?? []).map((o: AccountData["orders"][number]) => ({
            orderId: o.orderId,
            total: o.total,
            status: o.status,
            createdAt: o.createdAt,
            items: o.items.map((i) => ({ slug: i.slug, name: i.name, qty: i.qty })),
          })),
        });
      } catch {
        router.replace("/account/login");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="pt-[4.75rem]">
      <div className="container-lux py-12 lg:py-16">
        {loading || !data ? (
          <p className="py-24 text-center text-charcoal-muted">Loading your account…</p>
        ) : (
          <AccountView data={data} />
        )}
      </div>
    </div>
  );
}
