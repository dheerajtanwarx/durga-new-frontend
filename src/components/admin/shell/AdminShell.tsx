"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { adminGet } from "@/lib/admin/client";
import { useAuthStore } from "@/lib/admin/auth-store";
import { useUiStore } from "@/lib/admin/ui-store";
import type { AdminUser } from "@/lib/admin/types";
import { cn } from "@/lib/utils";
import { DesktopSidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Toaster } from "@/components/admin/ui/Toaster";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const theme = useUiStore((s) => s.theme);
  const setUser = useAuthStore((s) => s.setUser);
  const user = useAuthStore((s) => s.user);
  const [status, setStatus] = useState<"checking" | "ready" | "denied">("checking");

  useEffect(() => {
    let active = true;
    adminGet<{ admin: AdminUser | null }>("/api/admin/me")
      .then((data) => {
        if (!active) return;
        if (data.admin) {
          setUser(data.admin);
          setStatus("ready");
        } else {
          setStatus("denied");
          router.replace("/admin/login");
        }
      })
      .catch(() => {
        if (!active) return;
        setStatus("denied");
        router.replace("/admin/login");
      });
    return () => {
      active = false;
    };
  }, [router, setUser]);

  return (
    <div className={cn("admin-root min-h-dvh bg-app font-sans text-ink", theme === "dark" && "dark")}>
      {status !== "ready" || !user ? (
        <div className="grid min-h-dvh place-items-center">
          <Loader2 className="h-6 w-6 animate-spin text-burgundy" />
        </div>
      ) : (
        <div className="flex">
          <DesktopSidebar />
          <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
            <Topbar />
            <main id="main" className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
              {children}
            </main>
          </div>
        </div>
      )}
      <Toaster />
    </div>
  );
}
