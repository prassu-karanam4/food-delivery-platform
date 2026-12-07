"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bike, LogOut, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { deliveryLogoutThunk, toggleOnlineStatus } from "@/features/delivery/deliverySlice";
import { DELIVERY_NAV_LINKS } from "@/features/delivery/nav";
import { cn } from "@/lib/utils";

export function DeliveryShell({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { user } = useAppSelector((s) => s.delivery);

  const handleLogout = async () => {
    await dispatch(deliveryLogoutThunk());
    router.replace("/delivery-partner/login");
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
        <Link href="/delivery-partner" className="flex items-center gap-2 font-display text-base font-bold text-dark">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-brand text-white">
            <Bike className="h-5 w-5" />
          </span>
          <span className="hidden sm:inline">{user?.name}</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => dispatch(toggleOnlineStatus())}
            className={cn(
              "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors",
              user?.isOnline ? "bg-success/10 text-success" : "bg-dark/5 text-muted"
            )}
          >
            <span className={cn("h-2 w-2 rounded-full", user?.isOnline ? "bg-success" : "bg-muted")} />
            {user?.isOnline ? "Online" : "Offline"}
          </button>
          <NotificationBell recipientKey={user?.uid} orderLinkPrefix="/delivery-partner/active" />
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-muted hover:bg-dark/5"
          >
            {resolvedTheme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            onClick={handleLogout}
            aria-label="Log out"
            className="hidden h-9 w-9 items-center justify-center rounded-xl text-muted hover:bg-dark/5 sm:flex"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 pb-20">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur-md">
        <div className="flex h-16 items-center justify-around">
          {DELIVERY_NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className="flex flex-1 flex-col items-center justify-center gap-1 py-2"
              >
                <link.icon className={cn("h-5 w-5", isActive ? "text-primary" : "text-muted")} />
                <span className={cn("text-[11px] font-medium", isActive ? "text-primary" : "text-muted")}>
                  {link.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
