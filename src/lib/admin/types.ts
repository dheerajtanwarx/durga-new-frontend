import type { Address, OrderStatus, PaymentMethod } from "@/lib/types";

export interface AdminUser {
  name: string;
  email: string;
}

export interface AdminProduct {
  slug: string;
  name: string;
  price: number;
  mrp?: number;
  category: string;
  metal: "Gold" | "Silver";
  image: string;
  gallery: string[];
  description: string;
  purity: string;
  weight: string;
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

export interface AdminOrder {
  orderId: string;
  contact: { name: string; phone: string; email?: string };
  address: Address;
  items: { slug: string; name: string; image: string; category: string; price: number; qty: number; lineTotal: number }[];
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
