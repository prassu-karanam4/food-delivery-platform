"use client";

import { IndianRupee, Receipt, Star, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateMessage";
import { StatCard } from "@/features/vendor/components/StatCard";
import { SimpleBarChart } from "@/features/vendor/components/SimpleBarChart";
import { useVendorOrders } from "@/features/vendor/hooks/useVendorOrders";
import { getDerivedStatus, ORDER_STATUS_LABELS } from "@/features/orders/utils";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/features/orders/types";

export default function VendorAnalyticsPage() {
  const orders = useVendorOrders();

  if (orders.length === 0) {
    return (
      <div>
        <h1 className="font-display text-2xl font-bold text-dark">Analytics</h1>
        <Card className="mt-6">
          <EmptyState
            title="No data yet"
            description="Analytics will populate once customers start placing orders."
          />
        </Card>
      </div>
    );
  }

  const totalRevenue = orders.reduce((sum, o) => sum + o.pricing.total, 0);
  const avgOrderValue = totalRevenue / orders.length;

  const statusCounts = orders.reduce<Record<string, number>>((acc, order) => {
    const status = getDerivedStatus(order);
    acc[status] = (acc[status] ?? 0) + 1;
    return acc;
  }, {});

  const topItems = Object.values(
    orders
      .flatMap((o) => o.items)
     .reduce<Record<string, { name: string; quantity: number }>>((acc, item) => {
  const existingItem = acc[item.name];

  if (existingItem) {
    existingItem.quantity += item.quantity;
  } else {
    acc[item.name] = {
      name: item.name,
      quantity: item.quantity,
    };
  }

  return acc;
}, {})
  )
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Analytics</h1>
      <p className="mt-1 text-sm text-muted">Revenue overview and performance for your restaurant.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total revenue" value={formatCurrency(totalRevenue)} icon={IndianRupee} tone="success" />
        <StatCard label="Total orders" value={String(orders.length)} icon={Receipt} tone="primary" />
        <StatCard label="Avg. order value" value={formatCurrency(Math.round(avgOrderValue))} icon={TrendingUp} tone="primary" />
        <StatCard label="Best rated dish" value={topItems[0]?.name ?? "—"} icon={Star} tone="warning" />
      </div>

      <Card className="mt-6">
        <h2 className="mb-4 font-display text-base font-bold text-dark">Orders by status</h2>
        <SimpleBarChart
          data={(Object.entries(statusCounts) as [OrderStatus, number][]).map(([status, count]) => ({
            label: ORDER_STATUS_LABELS[status],
            value: count,
          }))}
        />
      </Card>

      <Card className="mt-4">
        <h2 className="mb-4 font-display text-base font-bold text-dark">Top-selling dishes</h2>
        {topItems.length > 0 ? (
          <SimpleBarChart data={topItems.map((i) => ({ label: i.name, value: i.quantity }))} />
        ) : (
          <p className="text-sm text-muted">No items sold yet.</p>
        )}
      </Card>
    </div>
  );
}
