/**
 * CheckoutDraftService — persists an in-progress checkout so a customer never
 * loses shipping details, coupon, payment method or step when they're bounced
 * through authentication (or simply reload). Guest drafts live in localStorage;
 * they're cleared once the order is placed.
 */

const KEY = "durga-checkout-draft";
const TTL_MS = 1000 * 60 * 60 * 24; // 24h — stale drafts are discarded

export interface CheckoutDraft {
  form: {
    fullName: string;
    phone: string;
    email: string;
    address1: string;
    address2: string;
    landmark: string;
    pincode: string;
    city: string;
    state: string;
  };
  payment: "cod" | "online";
  coupon: { code: string; discount: number } | null;
  step: string;
  updatedAt: number;
}

export function saveDraft(draft: Omit<CheckoutDraft, "updatedAt">): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...draft, updatedAt: Date.now() }));
  } catch {
    /* storage unavailable — non-fatal */
  }
}

export function loadDraft(): CheckoutDraft | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CheckoutDraft;
    if (!parsed?.updatedAt || Date.now() - parsed.updatedAt > TTL_MS) {
      localStorage.removeItem(KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
