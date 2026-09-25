"use client";

import { useRouter } from "next/navigation";
import { Clock, MapPin, Navigation as NavigationIcon, Store } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateMessage";
import { useAvailableOrders, useMyActiveOrder } from "@/features/delivery/hooks/useDeliveryOrders";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { acceptOrderThunk, rejectOrderThunk } from "@/features/orders/ordersSlice";
import { EARNING_PER_DELIVERY } from "@/features/delivery/types";
import { formatCurrency } from "@/lib/utils";

export default function DeliveryHomePage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector((s) => s.delivery.user);
  const availableOrders = useAvailableOrders();
  const activeOrder = useMyActiveOrder();

  if (activeOrder) {
    return (
      <div className="p-4 sm:p-6">
        <Card className="border-primary bg-primary-light">
          <p className="text-sm font-semibold text-primary">You have an active delivery</p>
          <p className="mt-1 text-sm text-dark">
            Order #{activeOrder.id.slice(0, 8).toUpperCase()} from {activeOrder.restaurantName}
          </p>
          <Button fullWidth className="mt-4" onClick={() => router.push(`/delivery-partner/active/${activeOrder.id}`)}>
            Continue delivery
          </Button>
        </Card>
      </div>
    );
  }

  if (!user?.isOnline) {
    return (
      <div className="p-4 sm:p-6">
        <Card className="flex flex-col items-center gap-2 py-10 text-center">
          <p className="font-display text-lg font-bold text-dark">You&apos;re offline</p>
          <p className="max-w-xs text-sm text-muted">
            Go online from the toggle at the top to start seeing available orders nearby.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <h1 className="font-display text-xl font-bold text-dark">Available orders</h1>
      <p className="mt-1 text-sm text-muted">{availableOrders.length} orders ready for pickup nearby.</p>

      {availableOrders.length === 0 ? (
        <Card className="mt-4">
          <EmptyState title="No orders right now" description="New orders will appear here as they're ready for pickup." />
        </Card>
      ) : (
        <div className="mt-4 space-y-3">
          {availableOrders.map((order) => (
            <Card key={order.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-dark">
                    <Store className="h-4 w-4 text-primary" /> {order.restaurantName}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                    <MapPin className="h-3.5 w-3.5" /> {order.address.city}, {order.address.pincode}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-success/10 px-2 py-1 text-xs font-bold text-success">
                  {formatCurrency(EARNING_PER_DELIVERY)} est.
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs text-muted">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {order.items.reduce((s, i) => s + i.quantity, 0)} items
                </span>
                <span>{formatCurrency(order.pricing.total)} order value</span>
              </div>

              <div className="mt-4 flex gap-2">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => user && dispatch(rejectOrderThunk({ orderId: order.id, partnerId: user.uid }))}
                >
                  Reject
                </Button>
                <Button
                  fullWidth
                  leftIcon={<NavigationIcon className="h-4 w-4" />}
                  onClick={() => {
                    if (!user) return;
                    dispatch(acceptOrderThunk({ orderId: order.id, partnerId: user.uid, partnerName: user.name })).then(
                      () => router.push(`/delivery-partner/active/${order.id}`)
                    );
                  }}
                >
                  Accept
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
