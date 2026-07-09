"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminGet, adminSend } from "./client";
import { toast } from "./toast-store";
import type {
  AdminOrder,
  AdminProduct,
  AnalyticsOverview,
  ActivityPage,
  Banner,
  Coupon,
  CustomerDetail,
  CustomerRow,
  InventoryItem,
  MetalRates,
  Notification,
} from "./types";
import type { OrderStatus } from "@/lib/types";

/* ── Analytics ────────────────────────────────────────────────── */

export function useOverview(range: string) {
  return useQuery({
    queryKey: ["overview", range],
    queryFn: () => adminGet<AnalyticsOverview>(`/api/admin/analytics/overview?range=${range}`),
    refetchInterval: 60_000,
  });
}

/* ── Notifications (polled) ───────────────────────────────────── */

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => adminGet<{ notifications: Notification[] }>("/api/admin/notifications").then((r) => r.notifications),
    refetchInterval: 30_000,
  });
}

/* ── Activity log ─────────────────────────────────────────────── */

export function useActivity(page: number) {
  return useQuery({
    queryKey: ["activity", page],
    queryFn: () => adminGet<ActivityPage>(`/api/admin/activity?page=${page}`),
  });
}

/* ── Products ─────────────────────────────────────────────────── */

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: () => adminGet<{ products: AdminProduct[] }>("/api/admin/products").then((r) => r.products),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (slug: string) => adminSend(`/api/admin/products/${slug}`, "DELETE"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product deleted");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

/* ── Inventory ────────────────────────────────────────────────── */

export function useInventory() {
  return useQuery({
    queryKey: ["inventory"],
    queryFn: () => adminGet<{ products: InventoryItem[] }>("/api/admin/inventory").then((r) => r.products),
  });
}

export function useSetStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { slug: string; stock: number }) =>
      adminSend(`/api/admin/inventory/${v.slug}`, "PATCH", { stock: v.stock }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["inventory"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Stock updated");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

/* ── Metal rates ──────────────────────────────────────────────── */

export function useRates() {
  return useQuery({
    queryKey: ["rates"],
    queryFn: () => adminGet<{ rates: MetalRates }>("/api/admin/rates").then((r) => r.rates),
  });
}

export function useSetRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { metal: "gold" | "silver"; rate24k: number }) =>
      adminSend("/api/admin/rates", "PUT", v),
    onSuccess: (_d, v) => {
      // Rate changes re-price the whole catalogue — refresh everything priced.
      qc.invalidateQueries({ queryKey: ["rates"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["inventory"] });
      toast.success(`${v.metal === "gold" ? "Gold" : "Silver"} rate updated`);
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

/** Set (rate > 0) or clear (rate null) a per-carat override for a lower purity. */
export function useSetKaratRate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { metal: "gold" | "silver"; purity: number; rate: number | null }) =>
      adminSend("/api/admin/rates/karat", "PUT", v),
    onSuccess: (_d, v) => {
      // A per-carat rate re-prices every product of that purity.
      qc.invalidateQueries({ queryKey: ["rates"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["inventory"] });
      toast.success(
        v.rate == null ? `${v.purity}K override cleared` : `${v.purity}K rate updated`,
      );
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

/* ── Orders ───────────────────────────────────────────────────── */

export function useOrders(status?: OrderStatus) {
  return useQuery({
    queryKey: ["orders", status ?? "all"],
    queryFn: () =>
      adminGet<{ orders: AdminOrder[] }>(`/api/admin/orders${status ? `?status=${status}` : ""}`).then((r) => r.orders),
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { orderId: string; status: OrderStatus }) =>
      adminSend<{ order: AdminOrder }>(`/api/admin/orders/${v.orderId}`, "PATCH", { status: v.status }),
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: ["orders"] });
      const snapshots = qc.getQueriesData<AdminOrder[]>({ queryKey: ["orders"] });
      snapshots.forEach(([key, data]) => {
        if (!data) return;
        qc.setQueryData<AdminOrder[]>(
          key,
          data.map((o) => (o.orderId === v.orderId ? { ...o, status: v.status } : o)),
        );
      });
      return { snapshots };
    },
    onError: (e: Error, _v, ctx) => {
      ctx?.snapshots.forEach(([key, data]) => qc.setQueryData(key, data));
      toast.error(e.message);
    },
    onSuccess: () => toast.success("Order updated"),
    onSettled: () => qc.invalidateQueries({ queryKey: ["orders"] }),
  });
}

/* ── Customers ────────────────────────────────────────────────── */

export function useCustomers() {
  return useQuery({
    queryKey: ["customers"],
    queryFn: () => adminGet<{ customers: CustomerRow[] }>("/api/admin/customers").then((r) => r.customers),
  });
}

export function useCustomer(id: string | null) {
  return useQuery({
    queryKey: ["customer", id],
    queryFn: () => adminGet<{ customer: CustomerDetail }>(`/api/admin/customers/${id}`).then((r) => r.customer),
    enabled: !!id,
  });
}

export function useBlockCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; blocked: boolean }) =>
      adminSend(`/api/admin/customers/${v.id}/block`, "PATCH", { blocked: v.blocked }),
    onSuccess: (_d, v) => {
      qc.invalidateQueries({ queryKey: ["customers"] });
      qc.invalidateQueries({ queryKey: ["customer", v.id] });
      toast.success(v.blocked ? "Customer blocked" : "Customer unblocked");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

/* ── Marketing: coupons ───────────────────────────────────────── */

export function useCoupons() {
  return useQuery({
    queryKey: ["coupons"],
    queryFn: () => adminGet<{ coupons: Coupon[] }>("/api/admin/coupons").then((r) => r.coupons),
  });
}

export function useSaveCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id?: string; body: Record<string, unknown> }) =>
      v.id ? adminSend(`/api/admin/coupons/${v.id}`, "PATCH", v.body) : adminSend("/api/admin/coupons", "POST", v.body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["coupons"] });
      toast.success("Coupon saved");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminSend(`/api/admin/coupons/${id}`, "DELETE"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["coupons"] });
      toast.success("Coupon deleted");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

/* ── Marketing: homepage banners ──────────────────────────────── */

export function useBanners() {
  return useQuery({
    queryKey: ["banners"],
    queryFn: () => adminGet<{ banners: Banner[] }>("/api/admin/banners").then((r) => r.banners),
  });
}

export function useSaveBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id?: string; body: Record<string, unknown> }) =>
      v.id ? adminSend(`/api/admin/banners/${v.id}`, "PATCH", v.body) : adminSend("/api/admin/banners", "POST", v.body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["banners"] });
      toast.success("Banner saved");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useDeleteBanner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminSend(`/api/admin/banners/${id}`, "DELETE"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["banners"] });
      toast.success("Banner deleted");
    },
    onError: (e: Error) => toast.error(e.message),
  });
}
