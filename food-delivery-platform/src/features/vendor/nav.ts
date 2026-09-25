import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  LayoutGrid,
  LayoutList,
  PackageSearch,
  Receipt,
  Store,
  Tags,
  Ticket,
} from "lucide-react";

export interface VendorNavLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const VENDOR_NAV_LINKS: VendorNavLink[] = [
  { label: "Dashboard", href: "/restaurant", icon: LayoutGrid },
  { label: "Orders", href: "/restaurant/orders", icon: Receipt },
  { label: "Menu", href: "/restaurant/menu", icon: LayoutList },
  { label: "Categories", href: "/restaurant/categories", icon: Tags },
  { label: "Offers & Coupons", href: "/restaurant/offers", icon: Ticket },
  { label: "Inventory", href: "/restaurant/inventory", icon: PackageSearch },
  { label: "Analytics", href: "/restaurant/analytics", icon: BarChart3 },
  { label: "Profile", href: "/restaurant/profile", icon: Store },
];
