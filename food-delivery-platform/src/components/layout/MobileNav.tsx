"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Receipt, Search, ShoppingBag, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAppSelector } from "@/hooks/useAppStore";
import { MOBILE_NAV_LINKS } from "@/constants";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  Home,
  Search,
  ShoppingBag,
  Receipt,
  User,
};

export function MobileNav() {
  const pathname = usePathname();
  const cartItemCount = useAppSelector((s) => s.cart.items.reduce((sum, i) => sum + i.quantity, 0));

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Mobile navigation"
    >
      <div className="flex h-16 items-center justify-around">
        {MOBILE_NAV_LINKS.map((link) => {
          const Icon = ICONS[link.icon ?? "Home"] ?? Home;
          const isActive = pathname === link.href;

          return (
            <Link
              key={link.href}
              href={link.href}
              className="relative flex flex-1 flex-col items-center justify-center gap-1 py-2"
            >
              <span className="relative">
                <Icon
                  className={cn(
                    "h-5 w-5 transition-colors",
                    isActive ? "text-primary" : "text-muted"
                  )}
                />
                {link.icon === "ShoppingBag" && cartItemCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-3.5 min-w-[0.875rem] items-center justify-center rounded-full bg-primary px-0.5 text-[9px] font-bold text-white">
                    {cartItemCount}
                  </span>
                )}
              </span>
              <span
                className={cn(
                  "text-[11px] font-medium transition-colors",
                  isActive ? "text-primary" : "text-muted"
                )}
              >
                {link.label}
              </span>
              {isActive && <span className="absolute -top-px h-0.5 w-8 rounded-full bg-primary" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
