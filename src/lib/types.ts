/** Shared shapes returned by the API, used across client components. */

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
export type PaymentMethod = "cod" | "online";

export interface Address {
  fullName: string;
  phone: string;
  address1: string;
  address2?: string;
  landmark?: string;
  pincode: string;
  city: string;
  state: string;
}

export interface Review {
  id: string;
  authorName: string;
  rating: number;
  title?: string;
  body: string;
  createdAt: string;
}

export interface ReviewSummary {
  count: number;
  average: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}
