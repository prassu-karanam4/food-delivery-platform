"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Moon, Search, ShoppingBag, Sun, UserRound, UtensilsCrossed } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/components/providers/ThemeProvider";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { useAppSelector } from "@/hooks/useAppStore";
import { APP_NAME, MAIN_NAV_LINKS } from "@/constants";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { user } = useAppSelector((s) => s.auth);
  const { addresses, activeAddressId } = useAppSelector((s) => s.location);
  const activeAddress = addresses.find((a) => a.id === activeAddressId);
  const cartItemCount = useAppSelector((s) => s.cart.items.reduce((sum, i) => sum + i.quantity, 0));

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/80 backdrop-blur-md">
      <Container size="lg">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2 font-display text-lg font-bold text-dark">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-brand text-white shadow-soft">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <span className="hidden sm:inline">{APP_NAME}</span>
          </Link>

          {/* Location — desktop */}
          <Link
            href={user ? "/profile" : "/login"}
            className="hidden items-center gap-1.5 rounded-xl px-2 py-1.5 text-sm text-muted transition-colors hover:bg-dark/5 hover:text-dark md:flex"
          >
            <MapPin className="h-4 w-4 text-primary" />
            <span className="max-w-[160px] truncate">
              {activeAddress ? `Deliver to: ${activeAddress.label}` : "Set your location"}
            </span>
          </Link>

          {/* Nav links — desktop */}
          <nav className="hidden items-center gap-1 lg:flex">
            {MAIN_NAV_LINKS.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                    isActive ? "bg-primary-light text-primary" : "text-muted hover:bg-dark/5 hover:text-dark"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5">
            <Button variant="ghost" size="icon" aria-label="Search" className="hidden sm:inline-flex">
              <Search className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={toggleTheme}
              className="hidden sm:inline-flex"
            >
              {resolvedTheme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Link href="/cart">
              <Button variant="primary" size="icon" aria-label="Cart" className="relative">
                <ShoppingBag className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-dark px-0.5 text-[10px] font-bold text-white">
                    {cartItemCount}
                  </span>
                )}
              </Button>
            </Link>
            {user && <NotificationBell recipientKey={user.phoneNumber} orderLinkPrefix="/orders" />}
            {user ? (
              <Link href="/profile">
                <Button variant="outline" size="icon" aria-label="Profile">
                  <UserRound className="h-5 w-5" />
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button variant="outline" size="sm" className="hidden sm:inline-flex">
                  Log in
                </Button>
              </Link>
            )}
          </div>
        </div>
      </Container>
    </header>
  );
}
