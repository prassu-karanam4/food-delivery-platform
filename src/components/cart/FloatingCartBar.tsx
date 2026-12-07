"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useAppSelector } from "@/hooks/useAppStore";
import { formatCurrency } from "@/lib/utils";

export function FloatingCartBar() {
  const pathname = usePathname();
  const { items } = useAppSelector((s) => s.cart);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const hideOnRoutes = pathname === "/cart" || pathname.startsWith("/checkout");

  return (
    <AnimatePresence>
      {itemCount > 0 && !hideOnRoutes && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="fixed inset-x-0 bottom-[4.25rem] z-30 px-4 md:bottom-6"
        >
          <Link
            href="/cart"
            className="mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-gradient-brand px-4 py-3.5 text-white shadow-raised"
          >
            <span className="flex items-center gap-2 text-sm font-semibold">
              <ShoppingBag className="h-4 w-4" />
              {itemCount} item{itemCount > 1 ? "s" : ""} · {formatCurrency(total)}
            </span>
            <span className="text-sm font-bold">View cart →</span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
