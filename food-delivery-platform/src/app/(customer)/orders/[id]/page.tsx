"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { Bike, MapPin, MessageCircle, Phone, Receipt, ShieldCheck } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateMessage";
import { Skeleton } from "@/components/ui/Loading";
import { OrderTrackingTimeline } from "@/features/orders/components/OrderTrackingTimeline";
import { useAppSelector } from "@/hooks/useAppStore";
import { formatCurrency } from "@/lib/utils";

// Both load external scripts / are only needed once the user reaches this
// step — kept out of the initial bundle for every other page in the app.
const ChatPanel = dynamic(() => import("@/features/chat/components/ChatPanel").then((m) => m.ChatPanel), {
  ssr: false,
});
const LiveTrackingMap = dynamic(
  () => import("@/features/tracking/components/LiveTrackingMap").then((m) => m.LiveTrackingMap),
  { ssr: false, loading: () => <Skeleton className="h-56 w-full rounded-2xl" /> }
);

function OrderTrackingContent() {
  const params = useParams<{ id: string }>();
  const order = useAppSelector((s) => s.orders.items.find((o) => o.id === params.id));
  const [chatOpen, setChatOpen] = useState(false);

  if (!order) {
    return (
      <Container size="sm" className="py-16">
        <EmptyState title="Order not found" description="We couldn't find this order in your history." />
      </Container>
    );
  }

  const canChat = Boolean(order.deliveryPartnerId) && order.status !== "delivered" && order.status !== "cancelled";

  return (
    <Container size="sm" className="py-8">
      <h1 className="font-display text-xl font-bold text-dark">{order.restaurantName}</h1>
      <p className="text-sm text-muted">Order #{order.id.slice(0, 8).toUpperCase()}</p>

      <Card className="mt-5">
        <OrderTrackingTimeline order={order} />
      </Card>

      {order.status === "out-for-delivery" && (
        <Card className="mt-4" padded={false}>
          <LiveTrackingMap order={order} />
        </Card>
      )}

      <Card className="mt-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-dark">
          <Receipt className="h-4 w-4 text-primary" /> Order summary
        </div>
        <div className="mt-3 space-y-1.5">
          {order.items.map((item) => (
            <div key={item.foodId} className="flex justify-between text-sm text-muted">
              <span>
                {item.quantity} × {item.name}
              </span>
              <span>{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between border-t border-border pt-3 text-sm font-bold text-dark">
          <span>Total</span>
          <span>{formatCurrency(order.pricing.total)}</span>
        </div>
      </Card>

      <Card className="mt-4 flex items-start gap-2">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-sm text-muted">
          {order.address.line1}, {order.address.city}, {order.address.state} - {order.address.pincode}
        </p>
      </Card>

      {order.deliveryPartnerName ? (
        <Card className="mt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-semibold text-dark">
              <Bike className="h-4 w-4 text-primary" /> {order.deliveryPartnerName} is on the way
            </p>
            {canChat && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<MessageCircle className="h-4 w-4" />}
                onClick={() => setChatOpen(true)}
              >
                Chat
              </Button>
            )}
          </div>
          {order.status !== "delivered" && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-primary-light px-3.5 py-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
              <p className="text-xs text-primary">
                Share this delivery OTP when your order arrives:{" "}
                <span className="text-sm font-bold tracking-widest">{order.deliveryOtp}</span>
              </p>
            </div>
          )}
        </Card>
      ) : (
        <Card className="mt-4 flex items-center gap-2 text-sm text-muted">
          <Phone className="h-4 w-4 text-primary" />
          Waiting for a delivery partner to be assigned.
        </Card>
      )}

      {order.deliveryPartnerId && (
        <ChatPanel
          open={chatOpen}
          orderId={order.id}
          currentUserId={order.customerPhone}
          currentUserRole="customer"
          otherPartyName={order.deliveryPartnerName ?? "Delivery partner"}
          onClose={() => setChatOpen(false)}
        />
      )}
    </Container>
  );
}

export default function OrderTrackingPage() {
  return (
    <ProtectedRoute>
      <OrderTrackingContent />
    </ProtectedRoute>
  );
}
