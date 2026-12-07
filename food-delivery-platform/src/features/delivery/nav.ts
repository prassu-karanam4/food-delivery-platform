import type { LucideIcon } from "lucide-react";
import { History, IndianRupee, PackageSearch, UserRound } from "lucide-react";

export interface DeliveryNavLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const DELIVERY_NAV_LINKS: DeliveryNavLink[] = [
  { label: "Orders", href: "/delivery-partner", icon: PackageSearch },
  { label: "History", href: "/delivery-partner/history", icon: History },
  { label: "Earnings", href: "/delivery-partner/earnings", icon: IndianRupee },
  { label: "Profile", href: "/delivery-partner/profile", icon: UserRound },
];
