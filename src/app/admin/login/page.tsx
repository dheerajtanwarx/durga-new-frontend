"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, Lock, Mail } from "lucide-react";
import { adminSend } from "@/lib/admin/client";
import { useUiStore } from "@/lib/admin/ui-store";
import { cn } from "@/lib/utils";

export default function AdminLoginPage() {
  const router = useRouter();
  const theme = useUiStore((s) => s.theme);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await adminSend("/api/admin/login", "POST", { email, password });
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
      setLoading(false);
    }
  };

  return (
    <div
      className={cn(
        "admin-root grid min-h-dvh place-items-center bg-app px-4 font-sans text-ink",
        theme === "dark" && "dark",
      )}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-sm"
      >
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl bg-burgundy text-lg font-display text-ivory">
            D
          </span>
          <h1 className="font-display text-2xl text-ink">
            Durga <span className="text-burgundy dark:text-gold">Admin</span>
          </h1>
          <p className="mt-1 text-sm text-ink-muted">Sign in to your dashboard</p>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <Field icon={<Mail className="h-4 w-4" />} label="Email">
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
              placeholder="admin@durgajewellery.com"
            />
          </Field>

          <Field icon={<Lock className="h-4 w-4" />} label="Password">
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
              placeholder="••••••••"
            />
          </Field>

          {error && (
            <p className="rounded-lg bg-burgundy/10 px-3 py-2 text-sm text-burgundy dark:text-burgundy-soft">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-burgundy font-medium text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign in
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-ink-muted">Protected area · authorised staff only</p>
      </motion.div>
    </div>
  );
}

function Field({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink-soft">{label}</span>
      <span className="flex items-center gap-2 rounded-lg border border-line bg-app px-3 py-2.5 focus-within:ring-2 focus-within:ring-burgundy/40">
        <span className="text-ink-muted">{icon}</span>
        {children}
      </span>
    </label>
  );
}
