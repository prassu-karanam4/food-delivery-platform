import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bike,
  CreditCard,
  FileText,
  LayoutGrid,
  LifeBuoy,
  Percent,
  Receipt,
  Star,
  Ticket,
  Users,
  UtensilsCrossed,
} from "lucide-react";

export interface AdminNavLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const ADMIN_NAV_LINKS: AdminNavLink[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutGrid },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Restaurants", href: "/admin/restaurants", icon: UtensilsCrossed },
  { label: "Delivery partners", href: "/admin/delivery-partners", icon: Bike },
  { label: "Orders", href: "/admin/orders", icon: Receipt },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Coupons", href: "/admin/coupons", icon: Ticket },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
  { label: "Commission", href: "/admin/commission", icon: Percent },
  { label: "Reports", href: "/admin/reports", icon: FileText },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Support tickets", href: "/admin/support", icon: LifeBuoy },
];
