"use client";

import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateMessage";
import { useAppSelector } from "@/hooks/useAppStore";
import { RESTAURANTS } from "@/features/restaurants/data/mockData";
import { formatCurrency } from "@/lib/utils";

export default function AdminReportsPage() {
  const orders = useAppSelector((s) => s.orders.items);
  const commissionRates = useAppSelector((s) => s.admin.commissionRates);

  const perRestaurant = RESTAURANTS.map((restaurant) => {
    const restaurantOrders = orders.filter((o) => o.restaurantId === restaurant.id);
    const revenue = restaurantOrders.reduce((sum, o) => sum + o.pricing.subtotal, 0);
    const rate = commissionRates[restaurant.id] ?? 20;
    return {
      id: restaurant.id,
      name: restaurant.name,
      orderCount: restaurantOrders.length,
      revenue,
      commissionEarned: Math.round((revenue * rate) / 100),
    };
  }).sort((a, b) => b.revenue - a.revenue);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Reports</h1>
      <p className="mt-1 text-sm text-muted">Revenue and commission earned per restaurant.</p>

      {orders.length === 0 ? (
        <Card className="mt-6">
          <EmptyState title="No data yet" description="Reports will populate once orders start coming in." />
        </Card>
      ) : (
        <Card className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted">
                <th className="pb-2 font-medium">Restaurant</th>
                <th className="pb-2 font-medium">Orders</th>
                <th className="pb-2 font-medium">Revenue</th>
                <th className="pb-2 font-medium">Commission earned</th>
              </tr>
            </thead>
            <tbody>
              {perRestaurant.map((row) => (
                <tr key={row.id} className="border-b border-border last:border-0">
                  <td className="py-2.5 font-medium text-dark">{row.name}</td>
                  <td className="py-2.5 text-muted">{row.orderCount}</td>
                  <td className="py-2.5 text-muted">{formatCurrency(row.revenue)}</td>
                  <td className="py-2.5 font-semibold text-success">{formatCurrency(row.commissionEarned)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
