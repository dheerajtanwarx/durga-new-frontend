"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, CheckCircle2, ChevronRight, LogIn, ShoppingBag, Tag, Truck, X } from "lucide-react";
import { useCart, type CartItem } from "@/components/cart/CartProvider";
import { useSession } from "@/components/auth/SessionProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Button } from "@/components/ui/Button";
import { buildWhatsAppUrl, SITE } from "@/lib/site";
import { apiJSON } from "@/lib/api";
import { saveDraft, loadDraft, clearDraft } from "@/lib/services/checkout-draft";
import { formatINR, cn } from "@/lib/utils";

interface AppliedCoupon {
  code: string;
  discount: number;
}

const STATES = [
  "Andhra Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra",
  "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
];

type Payment = "cod" | "online";

interface Form {
  fullName: string;
  phone: string;
  email: string;
  address1: string;
  address2: string;
  landmark: string;
  pincode: string;
  city: string;
  state: string;
}

const EMPTY: Form = {
  fullName: "", phone: "", email: "", address1: "", address2: "",
  landmark: "", pincode: "", city: "", state: "",
};

function buildOrderMessage(
  f: Form,
  items: CartItem[],
  subtotal: number,
  id: string,
  payment: Payment,
  coupon: AppliedCoupon | null,
) {
  const addr = [f.address1, f.address2, f.landmark && `Near ${f.landmark}`, `${f.city}, ${f.state} - ${f.pincode}`]
    .filter(Boolean)
    .join(", ");
  const total = Math.max(0, subtotal - (coupon?.discount ?? 0));
  const lines = [
    `Hello ${SITE.name}! 🙏`,
    `New order *${id}*`,
    "",
    "*Items:*",
    ...items.map((i) => `• ${i.name} × ${i.qty} — ${formatINR(i.lineTotal)}`),
    "",
    `*Subtotal:* ${formatINR(subtotal)}`,
    coupon ? `*Coupon ${coupon.code}:* −${formatINR(coupon.discount)}` : "",
    `*Total:* ${formatINR(total)}`,
    `*Payment:* ${payment === "cod" ? "Cash on Delivery" : "Online (send payment link)"}`,
    "",
    "*Deliver to:*",
    f.fullName,
    f.phone,
    f.email,
    addr,
    "",
    "Please confirm availability, making charges & delivery date.",
  ].filter(Boolean);
  return buildWhatsAppUrl(lines.join("\n"));
}

export default function CheckoutPage() {
  const { items, count, subtotal, hydrated, clear, isStale, refreshPrices } = useCart();
  const { user, ready } = useSession();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [payment, setPayment] = useState<Payment>("cod");
  const [step, setStep] = useState("shipping");
  const [placed, setPlaced] = useState<null | { id: string; total: number; waUrl: string; lockedAt: string; metals: string }>(null);
  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const restored = useRef(false);

  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const total = Math.max(0, subtotal - discount);

  // Restore an in-progress checkout (survives the auth round-trip / reloads).
  // A saved draft wins; otherwise, a signed-in customer is prefilled from their
  // profile + first saved address. Runs once, after the session resolves.
  useEffect(() => {
    if (restored.current || !ready) return;
    restored.current = true;

    const urlStep = new URLSearchParams(window.location.search).get("step");
    const draft = loadDraft();
    if (draft) {
      setForm(draft.form);
      setPayment(draft.payment);
      setCoupon(draft.coupon);
      setStep(urlStep || draft.step || "shipping");
      return;
    }
    if (urlStep) setStep(urlStep);
    if (user) {
      const addr = user.addresses?.[0];
      setForm((f) => ({
        ...f,
        fullName: f.fullName || user.name || "",
        email: f.email || user.email || "",
        phone: f.phone || user.phone || "",
        address1: f.address1 || addr?.address1 || "",
        address2: f.address2 || addr?.address2 || "",
        landmark: f.landmark || addr?.landmark || "",
        pincode: f.pincode || addr?.pincode || "",
        city: f.city || addr?.city || "",
        state: f.state || addr?.state || "",
      }));
    }
  }, [ready, user]);

  // Persist the draft as the customer fills it in (so a mid-checkout sign-in
  // never loses their progress). Skipped once the order is placed.
  useEffect(() => {
    if (!restored.current || placed) return;
    saveDraft({ form, payment, coupon, step });
  }, [form, payment, coupon, step, placed]);

  const set = (key: keyof Form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  };

  const applyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code || applyingCoupon) return;
    setApplyingCoupon(true);
    setCouponError(null);
    try {
      const res = await apiJSON("/api/coupons/validate", "POST", { code, subtotal });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "That coupon can't be applied");
      setCoupon({ code: data.code as string, discount: data.discount as number });
      setCouponInput("");
    } catch (err) {
      setCoupon(null);
      setCouponError(err instanceof Error ? err.message : "That coupon can't be applied");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponError(null);
  };

  const validate = (): boolean => {
    const e: Partial<Record<keyof Form, string>> = {};
    if (!form.fullName.trim()) e.fullName = "Please enter your name";
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) e.phone = "Enter a valid 10-digit mobile number";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      e.email = "Enter a valid email";
    if (!form.address1.trim()) e.address1 = "Please enter your address";
    if (!/^\d{6}$/.test(form.pincode.trim())) e.pincode = "Enter a valid 6-digit pincode";
    if (!form.city.trim()) e.city = "Please enter your city";
    if (!form.state) e.state = "Please select a state";
    setErrors(e);
    if (Object.keys(e).length) {
      const first = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']");
      first?.focus();
      return false;
    }
    return true;
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (items.length === 0 || placing || !validate()) return;
    setPlacing(true);
    setPlaceError(null);

    // Stale-cart guard: if the shown prices are older than 30 min, re-price at
    // the live metal rate first. If anything moved, pause and let the shopper
    // review the new total rather than silently charging a different price.
    if (isStale) {
      try {
        const { changed } = await refreshPrices();
        if (changed) {
          setPlaceError("Metal rates have updated since you added these items — your total has been refreshed. Please review and place your order again.");
          setPlacing(false);
          return;
        }
      } catch {
        /* if the re-quote fails, fall through — the server still prices fresh */
      }
    }

    try {
      const res = await apiJSON("/api/orders", "POST", {
        contact: { name: form.fullName, phone: form.phone, email: form.email || undefined },
        address: {
          fullName: form.fullName,
          phone: form.phone,
          address1: form.address1,
          address2: form.address2,
          landmark: form.landmark,
          pincode: form.pincode,
          city: form.city,
          state: form.state,
        },
        items: items.map((i) => ({ slug: i.slug, qty: i.qty })),
        payment,
        couponCode: coupon?.code,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not place your order. Please try again.");

      const id = data.orderId as string;
      const orderTotal = typeof data.total === "number" ? data.total : total;
      const appliedCoupon: AppliedCoupon | null =
        typeof data.couponCode === "string" && typeof data.discount === "number"
          ? { code: data.couponCode, discount: data.discount }
          : null;
      const waUrl = buildOrderMessage(form, items, data.subtotal ?? subtotal, id, payment, appliedCoupon);
      // The order snapshotted its price server-side — surface the lock details.
      const lockedAt = typeof data.createdAt === "string" ? data.createdAt : new Date().toISOString();
      const orderItems = (data.items ?? []) as { metal?: string }[];
      const metals = [...new Set(orderItems.map((i) => i.metal).filter(Boolean))].join(" & ") || "metal";
      setPlaced({ id, total: orderTotal, waUrl, lockedAt, metals });
      window.open(waUrl, "_blank", "noopener,noreferrer");
      clear();
      clearDraft();
    } catch (err) {
      setPlaceError(err instanceof Error ? err.message : "Could not place your order. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  const summary = useMemo(() => items, [items]);

  if (!hydrated) {
    return <div className="pt-[4.75rem]"><div className="py-32 text-center text-charcoal-muted">Loading…</div></div>;
  }

  // Confirmation
  if (placed) {
    return (
      <div className="pt-[4.75rem]">
        <div className="container-lux flex flex-col items-center gap-6 py-20 text-center lg:py-28">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="grid h-20 w-20 place-items-center rounded-full bg-burgundy/10"
          >
            <CheckCircle2 className="h-10 w-10 text-burgundy" />
          </motion.div>
          <div>
            <span className="eyebrow eyebrow-center justify-center">Order received</span>
            <h1 className="mt-3 display text-[2.4rem] leading-tight text-charcoal sm:text-[3rem]">
              Thank you for your order
            </h1>
            <p className="mx-auto mt-3 max-w-md text-pretty text-charcoal-muted">
              Your order <span className="font-semibold text-charcoal">{placed.id}</span> for{" "}
              <span className="font-semibold text-charcoal">{formatINR(placed.total)}</span> is with our
              team. We&apos;ve opened WhatsApp to confirm availability, making charges & delivery.
            </p>
            {/* Price is locked at checkout — it won't change if metal rates move. */}
            <p className="mx-auto mt-4 max-w-md rounded-xl border border-gold-deep/20 bg-gold-deep/5 px-4 py-3 text-sm text-charcoal-soft">
              🔒 Price locked at <span className="font-semibold text-charcoal">{formatINR(placed.total)}</span>, based on
              the {placed.metals} rate on{" "}
              {new Date(placed.lockedAt).toLocaleString("en-IN", {
                day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
              })}
              . This price is fixed for your order.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={placed.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-14 items-center gap-2.5 rounded-full bg-[#25D366] px-7 font-sans text-[0.85rem] font-semibold text-white transition-colors hover:bg-[#1eb955]"
            >
              <WhatsAppIcon className="h-5 w-5" /> Re-open WhatsApp
            </a>
            <Button href="/shop" variant="outline">
              Continue shopping
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Empty bag
  if (items.length === 0) {
    return (
      <div className="pt-[4.75rem]">
        <div className="container-lux flex flex-col items-center gap-6 py-24 text-center">
          <div className="grid h-24 w-24 place-items-center rounded-full bg-ivory-200">
            <ShoppingBag className="h-10 w-10 text-gold-deep" />
          </div>
          <div>
            <h1 className="font-display text-3xl text-charcoal">Your bag is empty</h1>
            <p className="mt-2 text-charcoal-muted">Add a piece before checking out.</p>
          </div>
          <Button href="/shop" variant="primary" withArrow>Start shopping</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-[4.75rem]">
      {/* Header */}
      <section className="border-b border-charcoal/10 bg-white">
        <div className="container-lux py-8">
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-[0.76rem] text-charcoal-muted">
            <Link href="/cart" className="transition-colors hover:text-burgundy">Bag</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-charcoal">Checkout</span>
          </nav>
          <h1 className="display text-[2.2rem] leading-none text-charcoal sm:text-[2.8rem]">Checkout</h1>
        </div>
      </section>

      <section className="container-lux py-10 lg:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.5fr_1fr]">
          {/* Form */}
          <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
            {/* Faster checkout for guests — returns straight back here with the
                draft intact. */}
            {ready && !user && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-burgundy/15 bg-burgundy/5 px-4 py-3">
                <p className="flex items-center gap-2 text-sm text-charcoal-soft">
                  <LogIn className="h-4 w-4 text-burgundy" />
                  Have an account? Sign in for a faster checkout.
                </p>
                <Link
                  href={`/account/login?returnTo=${encodeURIComponent(`/checkout?step=${step}`)}`}
                  className="shrink-0 rounded-full border border-burgundy px-4 py-1.5 text-sm font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-ivory"
                >
                  Sign in
                </Link>
              </div>
            )}

            {/* Contact */}
            <fieldset className="flex flex-col gap-4">
              <legend className="mb-2 font-display text-xl text-charcoal">Contact details</legend>
              <Field label="Full name" value={form.fullName} onChange={(v) => set("fullName", v)} error={errors.fullName} autoComplete="name" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Mobile number" value={form.phone} onChange={(v) => set("phone", v)} error={errors.phone} type="tel" inputMode="numeric" autoComplete="tel" placeholder="10-digit number" />
                <Field label="Email (optional)" value={form.email} onChange={(v) => set("email", v)} error={errors.email} type="email" autoComplete="email" required={false} />
              </div>
            </fieldset>

            {/* Address */}
            <fieldset className="flex flex-col gap-4">
              <legend className="mb-2 font-display text-xl text-charcoal">Shipping address</legend>
              <Field label="Flat / House no., Building" value={form.address1} onChange={(v) => set("address1", v)} error={errors.address1} autoComplete="address-line1" />
              <Field label="Area / Street (optional)" value={form.address2} onChange={(v) => set("address2", v)} autoComplete="address-line2" required={false} />
              <Field label="Landmark (optional)" value={form.landmark} onChange={(v) => set("landmark", v)} required={false} />
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Pincode" value={form.pincode} onChange={(v) => set("pincode", v)} error={errors.pincode} inputMode="numeric" autoComplete="postal-code" />
                <Field label="City" value={form.city} onChange={(v) => set("city", v)} error={errors.city} autoComplete="address-level2" />
                <SelectField label="State" value={form.state} onChange={(v) => set("state", v)} error={errors.state} options={STATES} />
              </div>
            </fieldset>

            {/* Payment */}
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-2 font-display text-xl text-charcoal">Payment method</legend>
              <PaymentOption
                active={payment === "cod"}
                onSelect={() => setPayment("cod")}
                icon={<Truck className="h-5 w-5" />}
                title="Cash on Delivery"
                desc="Pay when your jewellery arrives, fully insured."
              />
              <PaymentOption
                active={payment === "online"}
                onSelect={() => setPayment("online")}
                icon={<WhatsAppIcon className="h-5 w-5" />}
                title="Pay online (UPI / Card)"
                desc="We send a secure payment link on WhatsApp."
              />
            </fieldset>

            {placeError && (
              <p role="alert" className="rounded-xl bg-burgundy/10 px-4 py-3 text-sm text-burgundy">
                {placeError}
              </p>
            )}

            <button
              type="submit"
              disabled={placing}
              className="flex h-14 items-center justify-center gap-2 rounded-full bg-burgundy px-8 font-sans text-[0.9rem] font-semibold uppercase tracking-[0.08em] text-ivory shadow-card transition-all duration-300 hover:bg-burgundy-deep hover:-translate-y-0.5 disabled:opacity-60 lg:hidden"
            >
              {placing ? "Placing…" : `Place Order · ${formatINR(total)}`}
            </button>
          </form>

          {/* Summary */}
          <aside className="h-fit rounded-2xl border border-charcoal/10 bg-white p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl text-charcoal">Order Summary</h2>
            <ul className="mt-5 flex flex-col gap-4 border-b border-charcoal/10 pb-5">
              {summary.map((item) => (
                <li key={item.slug} className="flex items-center gap-3">
                  <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-ivory-200">
                    <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />
                    <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-burgundy text-[0.6rem] font-semibold text-ivory">
                      {item.qty}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-sans text-sm font-medium text-charcoal">{item.name}</p>
                    <p className="text-[0.7rem] uppercase tracking-[0.1em] text-charcoal-muted">{item.category}</p>
                  </div>
                  <span className="font-sans text-sm font-semibold tabular-nums text-charcoal">
                    {formatINR(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Coupon */}
            <div className="mt-5 border-b border-charcoal/10 pb-5">
              {coupon ? (
                <div className="flex items-center justify-between gap-3 rounded-xl bg-burgundy/5 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <Tag className="h-4 w-4 shrink-0 text-burgundy" />
                    <div className="min-w-0">
                      <p className="truncate font-sans text-sm font-semibold text-charcoal">{coupon.code}</p>
                      <p className="text-[0.72rem] text-charcoal-muted">You saved {formatINR(discount)}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="Remove coupon"
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-charcoal-muted transition-colors hover:bg-burgundy/10 hover:text-burgundy"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  <div className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        if (couponError) setCouponError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          applyCoupon();
                        }
                      }}
                      placeholder="Coupon code"
                      aria-label="Coupon code"
                      className="h-11 flex-1 rounded-xl border border-charcoal/15 bg-white px-4 font-sans text-sm uppercase tracking-wide text-charcoal outline-none transition-colors placeholder:normal-case placeholder:tracking-normal placeholder:text-charcoal-muted/60 focus:border-burgundy"
                    />
                    <button
                      type="button"
                      onClick={applyCoupon}
                      disabled={applyingCoupon || !couponInput.trim()}
                      className="h-11 shrink-0 rounded-xl border border-burgundy px-5 font-sans text-[0.82rem] font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-ivory disabled:opacity-50"
                    >
                      {applyingCoupon ? "…" : "Apply"}
                    </button>
                  </div>
                  {couponError && <p role="alert" className="text-[0.72rem] text-burgundy">{couponError}</p>}
                </div>
              )}
            </div>

            <dl className="mt-5 flex flex-col gap-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-charcoal-muted">Subtotal ({count} {count === 1 ? "item" : "items"})</dt>
                <dd className="font-semibold tabular-nums text-charcoal">{formatINR(subtotal)}</dd>
              </div>
              {coupon && (
                <div className="flex justify-between">
                  <dt className="text-charcoal-muted">Discount ({coupon.code})</dt>
                  <dd className="font-semibold tabular-nums text-burgundy">−{formatINR(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-charcoal-muted">Shipping</dt>
                <dd className="font-medium text-burgundy">Free</dd>
              </div>
            </dl>
            <div className="mt-5 flex items-baseline justify-between border-t border-charcoal/10 pt-5">
              <span className="font-display text-lg text-charcoal">Total</span>
              <span className="font-display text-3xl text-charcoal">{formatINR(total)}</span>
            </div>

            <button
              type="button"
              onClick={() => formRef.current?.requestSubmit()}
              disabled={placing}
              className="mt-6 hidden h-14 w-full items-center justify-center gap-2 rounded-full bg-burgundy px-8 font-sans text-[0.9rem] font-semibold uppercase tracking-[0.08em] text-ivory shadow-card transition-all duration-300 hover:bg-burgundy-deep hover:-translate-y-0.5 disabled:opacity-60 lg:flex"
            >
              {placing ? "Placing…" : "Place Order"}
            </button>

            <ul className="mt-6 flex flex-col gap-2.5">
              {["BIS Hallmarked & certified", "Free insured shipping", "7-day easy returns"].map((t) => (
                <li key={t} className="flex items-center gap-2 text-[0.78rem] text-charcoal-muted">
                  <BadgeCheck className="h-4 w-4 shrink-0 text-gold-deep" /> {t}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
    </div>
  );
}

/* --- Field primitives --- */

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  inputMode?: "text" | "numeric" | "tel" | "email";
  autoComplete?: string;
  placeholder?: string;
  required?: boolean;
}

function Field({ label, value, onChange, error, type = "text", inputMode, autoComplete, placeholder, required = true }: FieldProps) {
  const id = label.toLowerCase().replace(/[^a-z]+/g, "-");
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-sans text-[0.78rem] font-medium text-charcoal-soft">
        {label} {required && <span className="text-burgundy">*</span>}
      </label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        className={cn(
          "h-12 rounded-xl border bg-white px-4 font-sans text-sm text-charcoal outline-none transition-colors placeholder:text-charcoal-muted/60",
          error ? "border-burgundy focus:border-burgundy" : "border-charcoal/15 focus:border-burgundy",
        )}
      />
      {error && (
        <p id={`${id}-err`} role="alert" className="text-[0.72rem] text-burgundy">
          {error}
        </p>
      )}
    </div>
  );
}

function SelectField({ label, value, onChange, error, options }: { label: string; value: string; onChange: (v: string) => void; error?: string; options: string[] }) {
  const id = "field-state";
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-sans text-[0.78rem] font-medium text-charcoal-soft">
        {label} <span className="text-burgundy">*</span>
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? "true" : undefined}
        className={cn(
          "h-12 rounded-xl border bg-white px-4 font-sans text-sm outline-none transition-colors",
          value ? "text-charcoal" : "text-charcoal-muted/60",
          error ? "border-burgundy" : "border-charcoal/15 focus:border-burgundy",
        )}
      >
        <option value="">Select state</option>
        {options.map((o) => (
          <option key={o} value={o} className="text-charcoal">{o}</option>
        ))}
      </select>
      {error && <p role="alert" className="text-[0.72rem] text-burgundy">{error}</p>}
    </div>
  );
}

function PaymentOption({ active, onSelect, icon, title, desc }: { active: boolean; onSelect: () => void; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={cn(
        "flex items-center gap-4 rounded-xl border p-4 text-left transition-all duration-300",
        active ? "border-burgundy bg-burgundy/5" : "border-charcoal/15 hover:border-charcoal/30",
      )}
    >
      <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full", active ? "bg-burgundy text-ivory" : "bg-ivory-200 text-charcoal")}>
        {icon}
      </span>
      <span className="flex-1">
        <span className="block font-sans text-sm font-semibold text-charcoal">{title}</span>
        <span className="block text-[0.76rem] text-charcoal-muted">{desc}</span>
      </span>
      <span className={cn("grid h-5 w-5 place-items-center rounded-full border-2", active ? "border-burgundy" : "border-charcoal/30")}>
        {active && <span className="h-2.5 w-2.5 rounded-full bg-burgundy" />}
      </span>
    </button>
  );
}
