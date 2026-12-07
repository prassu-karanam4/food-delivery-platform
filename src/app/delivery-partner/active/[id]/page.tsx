"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { CheckCircle2, MapPin, MessageCircle, Navigation as NavigationIcon, Phone, ShieldCheck, Store } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateMessage";
import { Skeleton } from "@/components/ui/Loading";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { confirmDeliveryThunk, updateOrderStatusThunk } from "@/features/orders/ordersSlice";
import { incrementDeliveryCount } from "@/features/delivery/deliverySlice";
import { getDerivedStatus } from "@/features/orders/utils";
import { buildMapsUrl, calculateEarningForOrder } from "@/features/delivery/utils";
import { formatCurrency } from "@/lib/utils";

const ChatPanel = dynamic(() => import("@/features/chat/components/ChatPanel").then((m) => m.ChatPanel), {
  ssr: false,
});
const LiveTrackingMap = dynamic(
  () => import("@/features/tracking/components/LiveTrackingMap").then((m) => m.LiveTrackingMap),
  { ssr: false, loading: () => <Skeleton className="h-56 w-full rounded-2xl" /> }
);

export default function ActiveDeliveryPage() {
  const params = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector((s) => s.delivery.user);
  const order = useAppSelector((s) => s.orders.items.find((o) => o.id === params.id));

  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  if (!order || order.deliveryPartnerId !== user?.uid) {
    return (
      <Container size="sm" className="py-16">
        <EmptyState title="Delivery not found" description="This order isn't assigned to you, or no longer exists." />
      </Container>
    );
  }

  const status = getDerivedStatus(order);

  if (status === "delivered") {
    return (
      <Container size="sm" className="flex flex-col items-center py-14 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-success/10 text-success animate-scale-in">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold text-dark">Delivery complete!</h1>
        <p className="mt-1.5 max-w-sm text-sm text-muted">
          You earned {formatCurrency(calculateEarningForOrder(order))} for this delivery.
        </p>
        <Button className="mt-6" onClick={() => router.push("/delivery-partner")}>
          Back to available orders
        </Button>
      </Container>
    );
  }

  const handlePickup = () => {
    dispatch(updateOrderStatusThunk({ orderId: order.id, status: "out-for-delivery" }));
  };

  const handleCompleteDelivery = async (e: FormEvent) => {
    e.preventDefault();
    setOtpError(null);
    setIsCompleting(true);
    const action = await dispatch(confirmDeliveryThunk({ orderId: order.id, otp }));
    setIsCompleting(false);

    if (confirmDeliveryThunk.fulfilled.match(action)) {
      dispatch(incrementDeliveryCount());
    } else {
      setOtpError((action.payload as string) ?? "Incorrect OTP.");
    }
  };

  const isAtRestaurant = status === "confirmed" || status === "preparing";

  return (
    <Container size="sm" className="py-6">
      <h1 className="font-display text-xl font-bold text-dark">Order #{order.id.slice(0, 8).toUpperCase()}</h1>
      <p className="mt-1 text-sm text-muted">
        {isAtRestaurant ? "Head to the restaurant for pickup" : "Deliver to the customer"}
      </p>

      {/* Restaurant details */}
      <Card className="mt-5">
        <p className="flex items-center gap-2 text-sm font-bold text-dark">
          <Store className="h-4 w-4 text-primary" /> {order.restaurantName}
        </p>
        {order.restaurantArea && <p className="mt-1 text-sm text-muted">{order.restaurantArea}</p>}
        <a
          href={buildMapsUrl(`${order.restaurantName} ${order.restaurantArea ?? ""}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
        >
          <NavigationIcon className="h-4 w-4" /> Get directions to restaurant
        </a>

        {isAtRestaurant && (
          <Button fullWidth className="mt-4" onClick={handlePickup}>
            I&apos;ve picked up the order
          </Button>
        )}
      </Card>

      {/* Customer details — shown once picked up */}
      {!isAtRestaurant && (
        <Card className="mt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-bold text-dark">
              <MapPin className="h-4 w-4 text-primary" /> {order.customerName}
            </p>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<MessageCircle className="h-4 w-4" />}
              onClick={() => setChatOpen(true)}
            >
              Chat
            </Button>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <Phone className="h-3.5 w-3.5" /> {order.customerPhone}
          </p>
          <p className="mt-1 text-sm text-muted">
            {order.address.line1}
            {order.address.line2 ? `, ${order.address.line2}` : ""}, {order.address.city}, {order.address.state} -{" "}
            {order.address.pincode}
          </p>
          <a
            href={buildMapsUrl(`${order.address.line1}, ${order.address.city}, ${order.address.pincode}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
          >
            <NavigationIcon className="h-4 w-4" /> Get directions to customer
          </a>
        </Card>
      )}

      {status === "out-for-delivery" && (
        <Card className="mt-4" padded={false}>
          <LiveTrackingMap order={order} />
        </Card>
      )}

      {/* Order items */}
      <Card className="mt-4">
        <p className="mb-2 text-sm font-semibold text-dark">Order items</p>
        {order.items.map((item) => (
          <div key={item.foodId} className="flex justify-between text-sm text-muted">
            <span>
              {item.quantity} × {item.name}
            </span>
          </div>
        ))}
        <div className="mt-2 flex justify-between border-t border-border pt-2 text-sm font-bold text-dark">
          <span>Order value</span>
          <span>{formatCurrency(order.pricing.total)}</span>
        </div>
      </Card>

      {/* Delivery OTP entry — shown once picked up */}
      {!isAtRestaurant && (
        <Card className="mt-4">
          <p className="flex items-center gap-2 text-sm font-bold text-dark">
            <ShieldCheck className="h-4 w-4 text-primary" /> Confirm delivery
          </p>
          <p className="mt-1 text-xs text-muted">Ask the customer for their 4-digit delivery OTP.</p>
          <form onSubmit={handleCompleteDelivery} className="mt-3 flex gap-2">
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              inputMode="numeric"
              maxLength={4}
              placeholder="4-digit OTP"
              className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-center text-sm font-semibold tracking-widest text-dark outline-none focus:border-primary placeholder:text-xs placeholder:font-normal placeholder:tracking-normal placeholder:text-muted"
            />
            <Button type="submit" isLoading={isCompleting} disabled={otp.length !== 4}>
              Complete
            </Button>
          </form>
          {otpError && <p className="mt-2 text-xs text-error">{otpError}</p>}
        </Card>
      )}

      <ChatPanel
        open={chatOpen}
        orderId={order.id}
        currentUserId={user!.uid}
        currentUserRole="delivery"
        otherPartyName={order.customerName}
        onClose={() => setChatOpen(false)}
      />
    </Container>
  );
}
