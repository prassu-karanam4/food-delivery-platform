"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Menu, Moon, ShieldCheck, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { adminLogoutThunk } from "@/features/admin/adminAuthSlice";
import { ADMIN_NAV_LINKS } from "@/features/admin/nav";
import { cn } from "@/lib/utils";

function SidebarLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {ADMIN_NAV_LINKS.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              isActive ? "bg-primary-light text-primary" : "text-muted hover:bg-dark/5 hover:text-dark"
            )}
          >
            <link.icon className="h-4 w-4 shrink-0" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { user } = useAppSelector((s) => s.adminAuth);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleLogout = async () => {
    await dispatch(adminLogoutThunk());
    router.replace("/admin/login");
  };

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 overflow-y-auto border-r border-border bg-surface p-5 lg:flex lg:flex-col">
        <Link href="/admin" className="flex items-center gap-2 font-display text-lg font-bold text-dark">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-brand text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
          Admin Console
        </Link>
        <p className="mt-1 truncate text-xs text-muted">{user?.email}</p>

        <div className="mt-6 flex-1">
          <SidebarLinks />
        </div>

        <Button variant="outline" fullWidth leftIcon={<LogOut className="h-4 w-4" />} onClick={handleLogout}>
          Log out
        </Button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">
          <button
            onClick={() => setMobileNavOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-dark lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="hidden font-display text-sm font-semibold text-dark lg:block">FastBite Admin</span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggleTheme}>
              {resolvedTheme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-brand text-sm font-bold text-white">
              {user?.name?.[0] ?? "A"}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>

      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex bg-dark/50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileNavOpen(false)}
          >
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-72 flex-col overflow-y-auto bg-surface p-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold text-dark">Admin Console</span>
                <button onClick={() => setMobileNavOpen(false)} aria-label="Close menu">
                  <X className="h-5 w-5 text-muted" />
                </button>
              </div>
              <p className="mt-1 truncate text-xs text-muted">{user?.email}</p>
              <div className="mt-6 flex-1">
                <SidebarLinks onNavigate={() => setMobileNavOpen(false)} />
              </div>
              <Button variant="outline" fullWidth leftIcon={<LogOut className="h-4 w-4" />} onClick={handleLogout}>
                Log out
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
