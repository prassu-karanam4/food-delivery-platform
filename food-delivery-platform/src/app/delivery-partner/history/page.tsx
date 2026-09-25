"use client";

import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateMessage";
import { OrderStatusBadge } from "@/features/orders/components/OrderStatusBadge";
import { useMyDeliveryHistory } from "@/features/delivery/hooks/useDeliveryOrders";
import { getDerivedStatus } from "@/features/orders/utils";
import { calculateEarningForOrder } from "@/features/delivery/utils";
import { formatCurrency } from "@/lib/utils";

export default function DeliveryHistoryPage() {
  const history = useMyDeliveryHistory();

  return (
    <div className="p-4 sm:p-6">
      <h1 className="font-display text-xl font-bold text-dark">Delivery history</h1>

      {history.length === 0 ? (
        <Card className="mt-4">
          <EmptyState title="No deliveries yet" description="Completed deliveries will show up here." />
        </Card>
      ) : (
        <div className="mt-4 space-y-3">
          {history.map((order) => {
            const status = getDerivedStatus(order);
            return (
              <Card key={order.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-dark">{order.restaurantName}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <OrderStatusBadge status={status} />
                </div>
                {status === "delivered" && (
                  <p className="mt-3 border-t border-border pt-3 text-sm font-semibold text-success">
                    +{formatCurrency(calculateEarningForOrder(order))} earned
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
