"use client";

import { useState } from "react";
import Image from "next/image";
import { PackageCheck, PackageX, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateMessage";
import { VegBadge } from "@/features/restaurants/components/Badges";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { toggleAvailability } from "@/features/vendor/vendorSlice";
import { cn } from "@/lib/utils";

export default function VendorInventoryPage() {
  const dispatch = useAppDispatch();
  const menuItems = useAppSelector((s) => s.vendor.menuItems);
  const [query, setQuery] = useState("");

  const filtered = menuItems.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
  const inStockCount = menuItems.filter((i) => i.isAvailable).length;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Inventory</h1>
      <p className="mt-1 text-sm text-muted">
        {inStockCount} of {menuItems.length} dishes are currently available for order.
      </p>

      <div className="mt-5 flex items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-3 shadow-soft">
        <Search className="h-4 w-4 shrink-0 text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your menu"
          className="w-full bg-transparent text-sm text-dark outline-none placeholder:text-muted"
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="mt-4">
          <EmptyState title="No dishes found" description="Try a different search, or add dishes from the Menu tab." />
        </Card>
      ) : (
        <div className="mt-4 space-y-2.5">
          {filtered.map((item) => (
            <Card key={item.id} className="flex items-center gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <VegBadge isVeg={item.isVeg} />
                <p className="mt-1 truncate text-sm font-semibold text-dark">{item.name}</p>
                <p className="text-xs text-muted">{item.category}</p>
              </div>
              <button
                onClick={() => dispatch(toggleAvailability(item.id))}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors",
                  item.isAvailable ? "bg-success/10 text-success" : "bg-error/10 text-error"
                )}
              >
                {item.isAvailable ? <PackageCheck className="h-3.5 w-3.5" /> : <PackageX className="h-3.5 w-3.5" />}
                {item.isAvailable ? "In stock" : "Out of stock"}
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
