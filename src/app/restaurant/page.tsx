"use client";

import Link from "next/link";
import { IndianRupee, LayoutList, Receipt, Timer } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateMessage";
import { StatCard } from "@/features/vendor/components/StatCard";
import { OrderStatusBadge } from "@/features/orders/components/OrderStatusBadge";
import { useVendorOrders } from "@/features/vendor/hooks/useVendorOrders";
import { useAppSelector } from "@/hooks/useAppStore";
import { getDerivedStatus } from "@/features/orders/utils";
import { formatCurrency } from "@/lib/utils";

function isToday(dateString: string) {
  const d = new Date(dateString);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

export default function VendorDashboardPage() {
  const orders = useVendorOrders();
  const menuItems = useAppSelector((s) => s.vendor.menuItems);

  const todayOrders = orders.filter((o) => isToday(o.createdAt));
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.pricing.total, 0);
  const pendingOrders = orders.filter((o) => {
    const status = getDerivedStatus(o);
    return status !== "delivered" && status !== "cancelled";
  });

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Dashboard</h1>
      <p className="mt-1 text-sm text-muted">Here&apos;s how your restaurant is doing today.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Today's orders" value={String(todayOrders.length)} icon={Receipt} tone="primary" />
        <StatCard label="Today's revenue" value={formatCurrency(todayRevenue)} icon={IndianRupee} tone="success" />
        <StatCard label="Pending orders" value={String(pendingOrders.length)} icon={Timer} tone="warning" />
        <StatCard label="Menu items" value={String(menuItems.length)} icon={LayoutList} tone="primary" />
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-dark">Recent orders</h2>
        <Link href="/restaurant/orders" className="text-sm font-semibold text-primary">
          View all
        </Link>
      </div>

      {orders.length === 0 ? (
        <Card className="mt-3">
          <EmptyState
            title="No orders yet"
            description="Orders placed by customers for your restaurant will show up here."
          />
        </Card>
      ) : (
        <div className="mt-3 space-y-3">
          {orders.slice(0, 5).map((order) => (
            <Card key={order.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-dark">
                  Order #{order.id.slice(0, 8).toUpperCase()}
                </p>
                <p className="text-xs text-muted">
                  {order.items.reduce((sum, i) => sum + i.quantity, 0)} items ·{" "}
                  {formatCurrency(order.pricing.total)}
                </p>
              </div>
              <OrderStatusBadge status={getDerivedStatus(order)} className="shrink-0" />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
