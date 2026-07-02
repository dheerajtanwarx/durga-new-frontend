"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { apiFetch } from "@/lib/api";
import type { Address } from "@/lib/types";

export type SessionRole = "admin" | "customer" | "guest";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "admin" | "customer";
  addresses: Address[];
}

interface SessionContextValue {
  role: SessionRole;
  user: SessionUser | null;
  /** True once the initial session lookup has resolved. */
  ready: boolean;
  /** Re-fetch the session (call right after login/logout). */
  refresh: () => Promise<SessionRole>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [role, setRole] = useState<SessionRole>("guest");
  const [ready, setReady] = useState(false);
  const inflight = useRef<Promise<SessionRole> | null>(null);

  const load = useCallback(async (): Promise<SessionRole> => {
    try {
      // Admins carry a separate cookie — check that first.
      const adminRes = await apiFetch("/api/admin/me");
      if (adminRes.ok) {
        const { admin } = await adminRes.json();
        if (admin) {
          setUser(null);
          setRole("admin");
          return "admin";
        }
      }
      const meRes = await apiFetch("/api/auth/me");
      const { user: u } = meRes.ok ? await meRes.json() : { user: null };
      if (u) {
        setUser(u as SessionUser);
        setRole("customer");
        return "customer";
      }
      setUser(null);
      setRole("guest");
      return "guest";
    } catch {
      setUser(null);
      setRole("guest");
      return "guest";
    }
  }, []);

  const refresh = useCallback(async (): Promise<SessionRole> => {
    // De-dupe concurrent refreshes (e.g. several providers reacting at once).
    if (inflight.current) return inflight.current;
    const p = load().finally(() => {
      inflight.current = null;
      setReady(true);
    });
    inflight.current = p;
    return p;
  }, [load]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo<SessionContextValue>(
    () => ({ role, user, ready, refresh }),
    [role, user, ready, refresh],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within a SessionProvider");
  return ctx;
}
