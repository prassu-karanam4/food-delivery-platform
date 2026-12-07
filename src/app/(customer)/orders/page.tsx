"use client";

import Link from "next/link";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateMessage";
import { OrderStatusBadge } from "@/features/orders/components/OrderStatusBadge";
import { useAppSelector } from "@/hooks/useAppStore";
import { getDerivedStatus } from "@/features/orders/utils";
import { formatCurrency } from "@/lib/utils";

function OrdersContent() {
  const orders = useAppSelector((s) => s.orders.items);

  if (orders.length === 0) {
    return (
      <Container size="sm" className="py-16">
        <EmptyState
          title="No orders yet"
          description="Your order history and live tracking will show up here once you place an order."
        />
      </Container>
    );
  }

  return (
    <Container size="sm" className="py-8">
      <h1 className="font-display text-2xl font-bold text-dark">Your orders</h1>

      <div className="mt-5 space-y-3">
        {orders.map((order) => {
          const status = getDerivedStatus(order);
          return (
            <Link key={order.id} href={`/orders/${order.id}`}>
              <Card hoverable>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-dark">{order.restaurantName}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      · {order.items.reduce((sum, i) => sum + i.quantity, 0)} items
                    </p>
                  </div>
                  <OrderStatusBadge status={status} className="shrink-0" />
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                  <p className="truncate text-xs text-muted">
                    {order.items.map((i) => i.name).join(", ")}
                  </p>
                  <p className="shrink-0 text-sm font-bold text-dark">{formatCurrency(order.pricing.total)}</p>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </Container>
  );
}

export default function OrdersPage() {
  return (
    <ProtectedRoute>
      <OrdersContent />
    </ProtectedRoute>
  );
}
