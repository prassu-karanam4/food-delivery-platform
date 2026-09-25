"use client";

import { useState } from "react";
import { Percent } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { setCommissionRate } from "@/features/admin/adminSlice";
import { RESTAURANTS } from "@/features/restaurants/data/mockData";
import { formatCurrency } from "@/lib/utils";

export default function AdminCommissionPage() {
  const dispatch = useAppDispatch();
  const commissionRates = useAppSelector((s) => s.admin.commissionRates);
  const orders = useAppSelector((s) => s.orders.items);
  const [editingId, setEditingId] = useState<string | null>(null);

  const revenueByRestaurant = orders.reduce<Record<string, number>>((acc, o) => {
    acc[o.restaurantId] = (acc[o.restaurantId] ?? 0) + o.pricing.subtotal;
    return acc;
  }, {});

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Commission management</h1>
      <p className="mt-1 text-sm text-muted">Set the platform commission rate charged to each restaurant.</p>

      <div className="mt-6 space-y-2.5">
        {RESTAURANTS.map((restaurant) => {
          const rate = commissionRates[restaurant.id] ?? 20;
          const restaurantRevenue = revenueByRestaurant[restaurant.id] ?? 0;
          const platformEarning = Math.round((restaurantRevenue * rate) / 100);

          return (
            <Card key={restaurant.id} className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-dark">{restaurant.name}</p>
                <p className="text-xs text-muted">
                  {formatCurrency(restaurantRevenue)} in orders · platform earns {formatCurrency(platformEarning)}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {editingId === restaurant.id ? (
                  <input
                    type="number"
                    min={0}
                    max={100}
                    autoFocus
                    defaultValue={rate}
                    onBlur={(e) => {
                      dispatch(setCommissionRate({ restaurantId: restaurant.id, rate: Number(e.target.value) }));
                      setEditingId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                    }}
                    className="w-16 rounded-lg border border-primary bg-surface px-2 py-1.5 text-sm text-dark outline-none"
                  />
                ) : (
                  <button
                    onClick={() => setEditingId(restaurant.id)}
                    className="flex items-center gap-1 rounded-lg bg-primary-light px-2.5 py-1.5 text-sm font-bold text-primary"
                  >
                    <Percent className="h-3.5 w-3.5" /> {rate}
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
