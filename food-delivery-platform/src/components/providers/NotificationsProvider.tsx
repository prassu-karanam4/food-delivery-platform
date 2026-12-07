"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { hydrateNotifications } from "@/features/notifications/notificationsSlice";
import { loadAllNotifications, addNotification } from "@/services/notification.service";
import { subscribe, publish } from "@/lib/realtimeBus";
import { ORDER_STATUS_LABELS } from "@/features/orders/utils";
import type { OrderStatus } from "@/features/orders/types";

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();

  const customerUser = useAppSelector((s) => s.auth.user);
  const orders = useAppSelector((s) => s.orders.items);
  const vendorRestaurantId = useAppSelector((s) => s.vendorAuth.user?.restaurantId);
  const deliveryPartnerId = useAppSelector((s) => s.delivery.user?.uid);

  useEffect(() => {
    dispatch(hydrateNotifications(loadAllNotifications()));

    const unsubscribe = subscribe((event) => {
      if (event.type === "notification:new") {
        dispatch(hydrateNotifications(loadAllNotifications()));
      }

      if (event.type === "order:status-updated") {
        const order = orders.find((o) => o.id === event.orderId);
        if (order && customerUser && order.customerPhone === customerUser.phoneNumber) {
          notify(dispatch, {
            recipientKey: customerUser.phoneNumber,
            recipientRole: "customer",
            title: "Order update: " + order.restaurantName,
            body: 'Your order is now "' + ORDER_STATUS_LABELS[event.status as OrderStatus] + '".',
            relatedOrderId: order.id,
          });
        }
      }

      if (event.type === "order:new") {
        if (vendorRestaurantId && event.restaurantId === vendorRestaurantId) {
          notify(dispatch, {
            recipientKey: vendorRestaurantId,
            recipientRole: "restaurant",
            title: "New order received",
            body: "A customer just placed an order — check your Orders tab.",
            relatedOrderId: event.orderId,
          });
        }
      }

      if (event.type === "chat:message") {
        const order = orders.find((o) => o.id === event.orderId);
        if (!order) return;

        const isCustomerRecipient =
          customerUser && order.customerPhone === customerUser.phoneNumber && event.senderRole !== "customer";
        const isPartnerRecipient =
          deliveryPartnerId && order.deliveryPartnerId === deliveryPartnerId && event.senderRole !== "delivery";

        if (isCustomerRecipient) {
          notify(dispatch, {
            recipientKey: customerUser!.phoneNumber,
            recipientRole: "customer",
            title: "New message from your delivery partner",
            body: event.text,
            relatedOrderId: order.id,
          });
        }
        if (isPartnerRecipient) {
          notify(dispatch, {
            recipientKey: deliveryPartnerId!,
            recipientRole: "delivery",
            title: "New message from the customer",
            body: event.text,
            relatedOrderId: order.id,
          });
        }
      }
    });

    return unsubscribe;
  }, [dispatch, customerUser, orders, vendorRestaurantId, deliveryPartnerId]);

  return <>{children}</>;
}

function notify(
  dispatch: ReturnType<typeof useAppDispatch>,
  params: {
    recipientKey: string;
    recipientRole: "customer" | "restaurant" | "delivery" | "admin";
    title: string;
    body: string;
    relatedOrderId?: string;
  }
) {
  const notification = {
    id: crypto.randomUUID(),
    isRead: false,
    createdAt: new Date().toISOString(),
    ...params,
  };
  addNotification(notification);
  dispatch(hydrateNotifications(loadAllNotifications()));
  publish({ type: "notification:new", recipientKey: params.recipientKey });
}
