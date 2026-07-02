"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, PackageX, Receipt } from "lucide-react";
import { useNotifications } from "@/lib/admin/queries";
import type { Notification } from "@/lib/admin/types";

const ICONS: Record<Notification["kind"], React.ReactNode> = {
  order: <Receipt className="h-4 w-4 text-green-500" />,
  stock: <PackageX className="h-4 w-4 text-burgundy" />,
};

function timeAgo(iso: string): string {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data: items = [] } = useNotifications();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="relative grid h-10 w-10 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-elevated hover:text-ink"
      >
        <Bell className="h-5 w-5" />
        {items.length > 0 && (
          <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-burgundy px-1 text-[0.6rem] font-bold text-ivory">
            {items.length > 9 ? "9+" : items.length}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-line bg-surface shadow-xl"
          >
            <div className="border-b border-line px-4 py-3">
              <p className="font-display text-sm text-ink">Notifications</p>
            </div>
            <div className="max-h-96 overflow-y-auto no-scrollbar">
              {items.length === 0 ? (
                <p className="px-4 py-10 text-center text-sm text-ink-muted">You&apos;re all caught up.</p>
              ) : (
                items.map((n, i) => (
                  <div key={i} className="flex gap-3 border-b border-line px-4 py-3 last:border-0">
                    <span className="mt-0.5">{ICONS[n.kind]}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink">{n.title}</p>
                      <p className="truncate text-xs text-ink-soft">{n.detail}</p>
                      <p className="mt-0.5 text-[0.65rem] text-ink-muted">{timeAgo(n.at)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
