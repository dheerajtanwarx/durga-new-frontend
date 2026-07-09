import type { Address, OrderStatus, PaymentMethod } from "@/lib/types";

export interface AdminUser {
  name: string;
  email: string;
}

export type Purity = 24 | 22 | 18 | 14 | 925;
export type MakingType = "percent" | "per_gram" | "flat";

export interface PriceBreakdown {
  rate24k: number;
  purityFactor: number;
  /** Effective ₹/gram used for this purity (may be a per-carat override). */
  ratePerGram: number;
  metalValue: number;
  making: number;
  wastage: number;
  stoneCost: number;
  subtotal: number;
  gst: number;
  price: number;
}

export interface AdminProduct {
  slug: string;
  name: string;
  /** Live computed price at the current metal rate. */
  price: number;
  priceBreakdown: PriceBreakdown;
  mrp?: number;
  category: string;
  metal: "Gold" | "Silver";
  /** Pricing components (price is derived, never stored). */
  purity: Purity;
  netWeight: number;
  makingType: MakingType;
  makingValue: number;
  wastagePercent: number;
  stoneCost: number;
  image: string;
  gallery: string[];
  description: string;
  highlights: string[];
  rating: number;
  reviews: number;
  tag?: "Bestseller" | "New" | "Trending";
  trending: boolean;
  bestseller: boolean;
  active: boolean;
  sku?: string;
  stock: number;
  lowStockThreshold: number;
  createdAt: string;
  updatedAt: string;
}

/** Current 24K rate/gram per metal, as returned by the rates endpoints. */
export interface RateInfo {
  rate24k: number;
  /**
   * Per-carat rate overrides (₹/gram) keyed by purity. Any purity not present
   * here is derived from `rate24k` at the conventional purity factor.
   */
  karatRates?: Partial<Record<Purity, number>>;
  updatedAt: string | null;
  source: "manual" | "api";
}

export interface MetalRates {
  gold: RateInfo;
  silver: RateInfo;
}

export interface InventoryItem {
  slug: string;
  name: string;
  sku?: string;
  image: string;
  category: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  active: boolean;
}

export interface AdminOrderItem {
  slug: string;
  name: string;
  image: string;
  category: string;
  price: number;
  qty: number;
  lineTotal: number;
  /* Locked price snapshot (present on orders placed under dynamic pricing). */
  metal?: "Gold" | "Silver";
  purity?: number;
  weightSnapshot?: number;
  rateSnapshot?: number;
  makingSnapshot?: number;
  unitPriceLocked?: number;
}

export interface AdminOrder {
  orderId: string;
  contact: { name: string; phone: string; email?: string };
  address: Address;
  items: AdminOrderItem[];
  subtotal: number;
  total: number;
  payment: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Kpi {
  value: number;
  trend: number | null;
}

export interface AnalyticsOverview {
  range: string;
  kpis: {
    revenue: Kpi;
    orders: Kpi;
    aov: Kpi;
    customers: Kpi;
    pending: number;
    totalProducts: number;
  };
  timeSeries: { date: string; revenue: number; orders: number }[];
  statusBreakdown: { status: OrderStatus; count: number }[];
  topProducts: { _id: string; name: string; image: string; units: number; revenue: number }[];
  lowStock: { slug: string; name: string; stock: number; lowStockThreshold: number; image: string }[];
  conversionRate: number | null;
  note: string;
}

export interface CustomerRow {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  blocked?: boolean;
  createdAt: string;
  lastLoginAt?: string | null;
  orderCount: number;
  totalSpent: number;
}

export interface CustomerDetail {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  blocked: boolean;
  addresses: Address[];
  createdAt: string;
  orders: AdminOrder[];
}

export interface Coupon {
  _id: string;
  code: string;
  type: "percent" | "flat";
  value: number;
  minOrder?: number;
  usageLimit?: number | null;
  usedCount: number;
  expiresAt?: string | null;
  active: boolean;
  createdAt: string;
}

export interface Banner {
  _id: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  image: string;
  ctaLabel?: string;
  ctaHref?: string;
  order: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityEntry {
  _id: string;
  actorEmail: string;
  action: string;
  targetType?: string;
  targetId?: string;
  createdAt: string;
}

export interface ActivityPage {
  items: ActivityEntry[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Notification {
  kind: "order" | "stock";
  title: string;
  detail: string;
  at: string;
}
