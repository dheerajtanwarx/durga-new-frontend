"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { apiJSON } from "@/lib/api";
import { useSession } from "@/components/auth/SessionProvider";
import { useReturnTo } from "@/hooks/useReturnTo";
import { clearReturnTo, RETURN_PARAM, withReturnTo } from "@/lib/auth-return";

function LoginForm() {
  const router = useRouter();
  const { refresh } = useSession();
  const { resolveTarget } = useReturnTo();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Carry any existing returnTo across to the register link.
  const registerHref = withReturnTo("/account/register", searchParams.get(RETURN_PARAM));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiJSON("/api/auth/login", "POST", { email, password });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      // Refresh session first so the cart/wishlist providers merge guest data.
      const role = await refresh();

      let target: string;
      if (role === "admin" || data.user?.role === "admin") {
        target = "/admin";
      } else if (data.firstLogin) {
        // First-ever login → introduce the brand on the homepage.
        target = "/";
      } else {
        target = resolveTarget("/account");
      }
      clearReturnTo();
      router.replace(target);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setLoading(false);
    }
  };

  return (
    <div className="pt-[4.75rem]">
      <div className="container-lux flex justify-center py-16 lg:py-24">
        <form onSubmit={onSubmit} className="w-full max-w-sm rounded-2xl border border-charcoal/10 bg-white p-8 shadow-card">
          <span className="eyebrow">Welcome back</span>
          <h1 className="mt-2 font-display text-3xl text-charcoal">Sign in</h1>

          <div className="mt-6 flex flex-col gap-4">
            <Input label="Email" type="email" value={email} onChange={setEmail} autoComplete="username" />
            <Input label="Password" type="password" value={password} onChange={setPassword} autoComplete="current-password" />
          </div>

          {error && <p role="alert" className="mt-4 rounded-lg bg-burgundy/10 px-3 py-2 text-sm text-burgundy">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 h-12 w-full rounded-full bg-burgundy text-sm font-semibold uppercase tracking-[0.08em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <p className="mt-5 text-center text-sm text-charcoal-muted">
            New here?{" "}
            <Link href={registerHref} className="font-medium text-burgundy hover:text-burgundy-deep">
              Create an account
            </Link>
          </p>

          <div className="mt-6 border-t border-charcoal/10 pt-5">
            <Link
              href="/admin/login"
              className="flex h-11 w-full items-center justify-center rounded-full border border-charcoal/15 text-sm font-semibold uppercase tracking-[0.08em] text-charcoal-soft transition-colors hover:border-burgundy hover:text-burgundy"
            >
              Sign in as Admin
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CustomerLoginPage() {
  return (
    <Suspense fallback={<div className="pt-[4.75rem]"><div className="py-32 text-center text-charcoal-muted">Loading…</div></div>}>
      <LoginForm />
    </Suspense>
  );
}

function Input({
  label, type, value, onChange, autoComplete,
}: {
  label: string; type: string; value: string; onChange: (v: string) => void; autoComplete?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-charcoal-soft">{label}</span>
      <input
        type={type}
        value={value}
        autoComplete={autoComplete}
        required
        onChange={(e) => onChange(e.target.value)}
        className="h-12 rounded-xl border border-charcoal/15 px-4 text-sm text-charcoal outline-none focus:border-burgundy"
      />
    </label>
  );
}
