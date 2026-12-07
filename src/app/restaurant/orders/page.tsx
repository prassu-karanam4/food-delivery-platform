"use client";

import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateMessage";
import { OrderStatusBadge } from "@/features/orders/components/OrderStatusBadge";
import { useVendorOrders } from "@/features/vendor/hooks/useVendorOrders";
import { useAppDispatch } from "@/hooks/useAppStore";
import { updateOrderStatusThunk } from "@/features/orders/ordersSlice";
import { getDerivedStatus, ORDER_STATUS_LABELS } from "@/features/orders/utils";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/features/orders/types";

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  placed: "confirmed",
  confirmed: "preparing",
  preparing: "out-for-delivery",
  "out-for-delivery": "delivered",
};

export default function VendorOrdersPage() {
  const dispatch = useAppDispatch();
  const orders = useVendorOrders();

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Orders</h1>
      <p className="mt-1 text-sm text-muted">Manage incoming orders and update their status.</p>

      {orders.length === 0 ? (
        <Card className="mt-6">
          <EmptyState title="No orders yet" description="New customer orders for your restaurant appear here." />
        </Card>
      ) : (
        <div className="mt-6 space-y-3">
          {orders.map((order) => {
            const status = getDerivedStatus(order);
            const nextStatus = NEXT_STATUS[status];

            return (
              <Card key={order.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-sm font-bold text-dark">
                      Order #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {new Date(order.createdAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <OrderStatusBadge status={status} />
                </div>

                <div className="mt-3 space-y-1 border-t border-border pt-3">
                  {order.items.map((item) => (
                    <div key={item.foodId} className="flex justify-between text-sm text-muted">
                      <span>
                        {item.quantity} × {item.name}
                      </span>
                      <span>{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between border-t border-border pt-2 text-sm font-bold text-dark">
                  <span>Total</span>
                  <span>{formatCurrency(order.pricing.total)}</span>
                </div>

                {status !== "delivered" && status !== "cancelled" && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {nextStatus && (
                      <button
                        onClick={() =>
                          dispatch(updateOrderStatusThunk({ orderId: order.id, status: nextStatus }))
                        }
                        className="rounded-xl bg-gradient-brand px-3.5 py-2 text-xs font-semibold text-white"
                      >
                        Mark as {ORDER_STATUS_LABELS[nextStatus]}
                      </button>
                    )}
                    <button
                      onClick={() => dispatch(updateOrderStatusThunk({ orderId: order.id, status: "cancelled" }))}
                      className="rounded-xl border border-error/30 px-3.5 py-2 text-xs font-semibold text-error"
                    >
                      Cancel order
                    </button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
