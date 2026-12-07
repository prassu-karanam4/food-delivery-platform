"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateMessage";
import { OrderStatusBadge } from "@/features/orders/components/OrderStatusBadge";
import { useAppSelector } from "@/hooks/useAppStore";
import { getDerivedStatus, ORDER_STATUS_LABELS } from "@/features/orders/utils";
import { formatCurrency, cn } from "@/lib/utils";
import type { OrderStatus } from "@/features/orders/types";

const FILTERS: (OrderStatus | "all")[] = ["all", "placed", "confirmed", "preparing", "out-for-delivery", "delivered", "cancelled"];

export default function AdminOrdersPage() {
  const orders = useAppSelector((s) => s.orders.items);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  const filtered = useMemo(() => {
    if (filter === "all") return orders;
    return orders.filter((o) => getDerivedStatus(o) === filter);
  }, [orders, filter]);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Orders</h1>
      <p className="mt-1 text-sm text-muted">All orders placed across the platform.</p>

      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              filter === f ? "border-primary bg-primary-light text-primary" : "border-border text-muted"
            )}
          >
            {f === "all" ? "All" : ORDER_STATUS_LABELS[f]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="mt-4">
          <EmptyState title="No orders" description="No orders match this filter yet." />
        </Card>
      ) : (
        <div className="mt-4 space-y-2.5">
          {filtered.map((order) => (
            <Card key={order.id} className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-dark">
                  {order.restaurantName} · #{order.id.slice(0, 8).toUpperCase()}
                </p>
                <p className="text-xs text-muted">
                  {order.customerName} · {order.paymentMethod.toUpperCase()} ·{" "}
                  {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="text-sm font-bold text-dark">{formatCurrency(order.pricing.total)}</span>
                <OrderStatusBadge status={getDerivedStatus(order)} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
