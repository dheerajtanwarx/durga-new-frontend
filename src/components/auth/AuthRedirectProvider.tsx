"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isBlockedLocation, peekReturnTo, rememberReturnTo, clearReturnTo } from "@/lib/auth-return";

interface AuthRedirectContextValue {
  /** Read (and keep) the remembered return location, if any. */
  peekReturnTo: () => string | null;
  /** Forget any remembered return location. */
  clearReturnTo: () => void;
}

const AuthRedirectContext = createContext<AuthRedirectContextValue | null>(null);

/**
 * Continuously records the customer's last "real" location (anything that
 * isn't an auth/admin route) into sessionStorage. This lets a guest click
 * "Sign in" from anywhere — even links that don't explicitly pass a
 * `returnTo` — and still be returned to exactly where they were, surviving a
 * refresh mid-auth. An explicit `?returnTo=` param always takes precedence.
 *
 * We read `window.location` in an effect (rather than `useSearchParams`) on
 * purpose: pulling search params this high in the tree would opt the whole app
 * out of static rendering.
 */
export function AuthRedirectProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || isBlockedLocation(pathname)) return;
    const loc = window.location.pathname + window.location.search + window.location.hash;
    rememberReturnTo(loc);
  }, [pathname]);

  const value = useMemo<AuthRedirectContextValue>(() => ({ peekReturnTo, clearReturnTo }), []);

  return <AuthRedirectContext.Provider value={value}>{children}</AuthRedirectContext.Provider>;
}

export function useAuthRedirect() {
  const ctx = useContext(AuthRedirectContext);
  if (!ctx) throw new Error("useAuthRedirect must be used within an AuthRedirectProvider");
  return ctx;
}
