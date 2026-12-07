"use client";

import { IndianRupee, Percent, Receipt, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateMessage";
import { StatCard } from "@/features/vendor/components/StatCard";
import { SimpleBarChart } from "@/features/vendor/components/SimpleBarChart";
import { useAppSelector } from "@/hooks/useAppStore";
import { getDerivedStatus, ORDER_STATUS_LABELS } from "@/features/orders/utils";
import { RESTAURANTS } from "@/features/restaurants/data/mockData";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/features/orders/types";

export default function AdminAnalyticsPage() {
  const orders = useAppSelector((s) => s.orders.items);
  const commissionRates = useAppSelector((s) => s.admin.commissionRates);

  if (orders.length === 0) {
    return (
      <div>
        <h1 className="font-display text-2xl font-bold text-dark">Analytics</h1>
        <Card className="mt-6">
          <EmptyState title="No data yet" description="Analytics will populate once orders start coming in." />
        </Card>
      </div>
    );
  }

  const totalRevenue = orders.reduce((sum, o) => sum + o.pricing.total, 0);
  const totalCommission = orders.reduce((sum, o) => {
    const rate = commissionRates[o.restaurantId] ?? 20;
    return sum + (o.pricing.subtotal * rate) / 100;
  }, 0);
  const avgOrderValue = totalRevenue / orders.length;

  const statusCounts = orders.reduce<Record<string, number>>((acc, order) => {
    const status = getDerivedStatus(order);
    acc[status] = (acc[status] ?? 0) + 1;
    return acc;
  }, {});

  const revenueByRestaurant = RESTAURANTS.map((r) => ({
    label: r.name,
    value: orders.filter((o) => o.restaurantId === r.id).reduce((sum, o) => sum + o.pricing.subtotal, 0),
  }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Analytics</h1>
      <p className="mt-1 text-sm text-muted">Platform-wide performance.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Gross revenue" value={formatCurrency(totalRevenue)} icon={IndianRupee} tone="success" />
        <StatCard label="Commission earned" value={formatCurrency(Math.round(totalCommission))} icon={Percent} tone="primary" />
        <StatCard label="Avg. order value" value={formatCurrency(Math.round(avgOrderValue))} icon={TrendingUp} tone="primary" />
        <StatCard label="Total orders" value={String(orders.length)} icon={Receipt} tone="primary" />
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

      {revenueByRestaurant.length > 0 && (
        <Card className="mt-4">
          <h2 className="mb-4 font-display text-base font-bold text-dark">Revenue by restaurant</h2>
          <SimpleBarChart data={revenueByRestaurant} valueFormatter={formatCurrency} />
        </Card>
      )}
    </div>
  );
}
