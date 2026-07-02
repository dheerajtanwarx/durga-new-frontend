"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { apiJSON } from "@/lib/api";
import { useSession } from "@/components/auth/SessionProvider";
import { clearReturnTo, RETURN_PARAM, withReturnTo } from "@/lib/auth-return";

function RegisterForm() {
  const router = useRouter();
  const { refresh } = useSession();
  const searchParams = useSearchParams();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loginHref = withReturnTo("/account/login", searchParams.get(RETURN_PARAM));
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiJSON("/api/auth/register", "POST", {
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        password: form.password,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create account");

      // Merge any guest cart/wishlist into the new account…
      await refresh();
      // …then land new customers on the homepage to discover the brand.
      clearReturnTo();
      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account");
      setLoading(false);
    }
  };

  return (
    <div className="pt-[4.75rem]">
      <div className="container-lux flex justify-center py-16 lg:py-24">
        <form onSubmit={onSubmit} className="w-full max-w-sm rounded-2xl border border-charcoal/10 bg-white p-8 shadow-card">
          <span className="eyebrow">Join the house</span>
          <h1 className="mt-2 font-display text-3xl text-charcoal">Create account</h1>

          <div className="mt-6 flex flex-col gap-4">
            <Input label="Full name" value={form.name} onChange={set("name")} autoComplete="name" />
            <Input label="Email" type="email" value={form.email} onChange={set("email")} autoComplete="email" />
            <Input label="Mobile (optional)" value={form.phone} onChange={set("phone")} autoComplete="tel" required={false} />
            <Input label="Password" type="password" value={form.password} onChange={set("password")} autoComplete="new-password" hint="At least 8 characters" />
          </div>

          {error && <p role="alert" className="mt-4 rounded-lg bg-burgundy/10 px-3 py-2 text-sm text-burgundy">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 h-12 w-full rounded-full bg-burgundy text-sm font-semibold uppercase tracking-[0.08em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-60"
          >
            {loading ? "Creating…" : "Create account"}
          </button>

          <p className="mt-5 text-center text-sm text-charcoal-muted">
            Already have an account?{" "}
            <Link href={loginHref} className="font-medium text-burgundy hover:text-burgundy-deep">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function CustomerRegisterPage() {
  return (
    <Suspense fallback={<div className="pt-[4.75rem]"><div className="py-32 text-center text-charcoal-muted">Loading…</div></div>}>
      <RegisterForm />
    </Suspense>
  );
}

function Input({
  label, type = "text", value, onChange, autoComplete, hint, required = true,
}: {
  label: string; type?: string; value: string; onChange: (v: string) => void;
  autoComplete?: string; hint?: string; required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-charcoal-soft">{label}</span>
      <input
        type={type}
        value={value}
        autoComplete={autoComplete}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 rounded-xl border border-charcoal/15 px-4 text-sm text-charcoal outline-none focus:border-burgundy"
      />
      {hint && <span className="text-xs text-charcoal-muted">{hint}</span>}
    </label>
  );
}
