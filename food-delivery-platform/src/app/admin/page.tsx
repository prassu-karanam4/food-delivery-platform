"use client";

import Link from "next/link";
import { LifeBuoy, Receipt, UtensilsCrossed, Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateMessage";
import { StatCard } from "@/features/vendor/components/StatCard";
import { OrderStatusBadge } from "@/features/orders/components/OrderStatusBadge";
import { useAppSelector } from "@/hooks/useAppStore";
import { getDerivedStatus } from "@/features/orders/utils";
import { RESTAURANTS } from "@/features/restaurants/data/mockData";
import { formatCurrency } from "@/lib/utils";

export default function AdminDashboardPage() {
  const orders = useAppSelector((s) => s.orders.items);
  const users = useAppSelector((s) => s.admin.users);
  const tickets = useAppSelector((s) => s.admin.tickets);

  const totalRevenue = orders.reduce((sum, o) => sum + o.pricing.total, 0);
  const openTickets = tickets.filter((t) => t.status !== "resolved").length;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Platform overview</h1>
      <p className="mt-1 text-sm text-muted">A snapshot of activity across FastBite.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total orders" value={String(orders.length)} icon={Receipt} tone="primary" />
        <StatCard label="Gross revenue" value={formatCurrency(totalRevenue)} icon={Receipt} tone="success" />
        <StatCard label="Restaurants" value={String(RESTAURANTS.length)} icon={UtensilsCrossed} tone="primary" />
        <StatCard label="Platform users" value={String(users.length)} icon={Users} tone="primary" />
      </div>

      {openTickets > 0 && (
        <Link href="/admin/support">
          <Card hoverable className="mt-4 flex items-center gap-3 border-warning/30 bg-warning/5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-warning/10 text-warning">
              <LifeBuoy className="h-4 w-4" />
            </span>
            <p className="text-sm font-semibold text-dark">
              {openTickets} support ticket{openTickets > 1 ? "s" : ""} need attention
            </p>
          </Card>
        </Link>
      )}

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-dark">Recent orders</h2>
        <Link href="/admin/orders" className="text-sm font-semibold text-primary">
          View all
        </Link>
      </div>

      {orders.length === 0 ? (
        <Card className="mt-3">
          <EmptyState title="No orders yet" description="Orders placed across the platform will show up here." />
        </Card>
      ) : (
        <div className="mt-3 space-y-3">
          {orders.slice(0, 5).map((order) => (
            <Card key={order.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-dark">
                  {order.restaurantName} · #{order.id.slice(0, 8).toUpperCase()}
                </p>
                <p className="text-xs text-muted">{formatCurrency(order.pricing.total)}</p>
              </div>
              <OrderStatusBadge status={getDerivedStatus(order)} className="shrink-0" />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
