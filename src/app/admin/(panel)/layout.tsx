"use client";

import { AdminProviders } from "@/components/admin/AdminProviders";
import { AdminShell } from "@/components/admin/shell/AdminShell";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminProviders>
      <AdminShell>{children}</AdminShell>
    </AdminProviders>
  );
}
