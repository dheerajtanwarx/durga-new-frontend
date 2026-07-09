import {
  LayoutDashboard,
  Package,
  Boxes,
  Coins,
  ShoppingBag,
  Users,
  Ticket,
  BarChart3,
  ScrollText,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Match child routes too (e.g. /admin/products/new). */
  matchPrefix?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Catalogue",
    items: [
      { href: "/admin/products", label: "Products", icon: Package, matchPrefix: true },
      { href: "/admin/inventory", label: "Inventory", icon: Boxes },
      { href: "/admin/rates", label: "Metal Rates", icon: Coins },
    ],
  },
  {
    label: "Sales",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ShoppingBag, matchPrefix: true },
      { href: "/admin/customers", label: "Customers", icon: Users, matchPrefix: true },
    ],
  },
  {
    label: "Growth",
    items: [
      { href: "/admin/marketing", label: "Marketing", icon: Ticket },
      { href: "/admin/reports", label: "Reports", icon: BarChart3 },
    ],
  },
  {
    label: "System",
    items: [{ href: "/admin/audit", label: "Activity Log", icon: ScrollText }],
  },
];
