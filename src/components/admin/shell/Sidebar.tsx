"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV } from "@/lib/admin/nav";
import { useUiStore } from "@/lib/admin/ui-store";

export function SidebarContent({
  onNavigate,
  forceExpanded,
}: {
  onNavigate?: () => void;
  forceExpanded?: boolean;
}) {
  const pathname = usePathname();
  const collapsed = useUiStore((s) => s.sidebarCollapsed) && !forceExpanded;

  const isActive = (href: string, prefix?: boolean) =>
    prefix ? pathname === href || pathname?.startsWith(`${href}/`) : pathname === href;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link href="/admin" className="flex items-center gap-2 font-display text-xl text-ink" onClick={onNavigate}>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-burgundy text-ivory">D</span>
          {!collapsed && (
            <span>
              Durga <span className="text-burgundy dark:text-gold">Admin</span>
            </span>
          )}
        </Link>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4 no-scrollbar">
        {NAV.map((group) => {
          const items = group.items;
          return (
            <div key={group.label}>
              {!collapsed && (
                <p className="px-3 pb-2 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  {group.label}
                </p>
              )}
              <div className="space-y-1">
                {items.map((item) => {
                  const active = isActive(item.href, item.matchPrefix);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active ? "text-burgundy dark:text-gold" : "text-ink-soft hover:bg-elevated hover:text-ink",
                        collapsed && "justify-center",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-0 rounded-lg bg-burgundy/10 dark:bg-gold/10"
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        />
                      )}
                      <item.icon className="relative h-[18px] w-[18px] shrink-0" />
                      {!collapsed && <span className="relative">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-line p-3">
        <Link
          href="/"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-elevated hover:text-ink",
            collapsed && "justify-center",
          )}
          title={collapsed ? "View store" : undefined}
        >
          <Store className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>View store</span>}
        </Link>
      </div>
    </div>
  );
}

/** Desktop rail — width animates on collapse. */
export function DesktopSidebar() {
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggle = useUiStore((s) => s.toggleSidebar);
  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 border-r border-line bg-surface transition-[width] duration-300 lg:block",
        collapsed ? "w-[76px]" : "w-64",
      )}
    >
      <SidebarContent />
      <button
        onClick={toggle}
        aria-label="Toggle sidebar"
        className="absolute -right-3 top-20 grid h-6 w-6 place-items-center rounded-full border border-line bg-surface text-ink-muted shadow-sm transition-colors hover:text-ink"
      >
        <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
      </button>
    </aside>
  );
}
