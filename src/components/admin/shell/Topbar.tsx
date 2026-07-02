"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useUiStore } from "@/lib/admin/ui-store";
import { NotificationBell } from "./NotificationBell";
import { UserMenu } from "./UserMenu";
import { SidebarContent } from "./Sidebar";

function ThemeToggle() {
  const theme = useUiStore((s) => s.theme);
  const toggle = useUiStore((s) => s.toggleTheme);
  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="grid h-10 w-10 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-elevated hover:text-ink"
    >
      {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

export function Topbar() {
  const mobileOpen = useUiStore((s) => s.mobileNavOpen);
  const setMobileNav = useUiStore((s) => s.setMobileNav);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-app/80 px-4 backdrop-blur-md lg:px-6">
        <button
          onClick={() => setMobileNav(true)}
          aria-label="Open menu"
          className="grid h-10 w-10 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-elevated hover:text-ink lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex-1" />

        <ThemeToggle />
        <NotificationBell />
        <div className="mx-1 h-6 w-px bg-line" />
        <UserMenu />
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNav(false)}
            />
            <motion.aside
              className="absolute left-0 top-0 h-full w-72 border-r border-line bg-surface"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <button
                onClick={() => setMobileNav(false)}
                aria-label="Close menu"
                className="absolute right-3 top-4 grid h-9 w-9 place-items-center rounded-lg text-ink-soft hover:bg-elevated"
              >
                <X className="h-5 w-5" />
              </button>
              <SidebarContent onNavigate={() => setMobileNav(false)} forceExpanded />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
