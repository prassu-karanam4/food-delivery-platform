"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, MapPin, Receipt, ShieldCheck } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateMessage";
import { useAppSelector } from "@/hooks/useAppStore";
import { formatCurrency } from "@/lib/utils";

function OrderConfirmationContent() {
  const params = useParams<{ orderId: string }>();
  const order = useAppSelector((s) => s.orders.items.find((o) => o.id === params.orderId));

  if (!order) {
    return (
      <Container size="sm" className="py-16">
        <EmptyState title="Order not found" description="This order may have already been delivered or removed." />
      </Container>
    );
  }

  return (
    <Container size="sm" className="flex flex-col items-center py-14 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-success/10 text-success animate-scale-in">
        <CheckCircle2 className="h-8 w-8" />
      </span>
      <h1 className="mt-4 font-display text-2xl font-bold text-dark">Order placed!</h1>
      <p className="mt-1.5 max-w-sm text-sm text-muted">
        {order.restaurantName} is preparing your order. You&apos;ll get updates as it makes its way to you.
      </p>

      <Card className="mt-8 w-full text-left">
        <div className="flex items-center gap-2 text-sm font-semibold text-dark">
          <Receipt className="h-4 w-4 text-primary" /> Order #{order.id.slice(0, 8).toUpperCase()}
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
          <span>Total paid</span>
          <span>{formatCurrency(order.pricing.total)}</span>
        </div>
        <div className="mt-3 flex items-start gap-2 border-t border-border pt-3 text-sm text-muted">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>
            {order.address.line1}, {order.address.city}, {order.address.state} - {order.address.pincode}
          </span>
        </div>
      </Card>

      <Card className="mt-4 w-full flex items-center gap-2 bg-primary-light">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
        <p className="text-left text-xs text-primary">
          Share this delivery OTP with your partner on arrival:{" "}
          <span className="text-sm font-bold tracking-widest">{order.deliveryOtp}</span>
        </p>
      </Card>

      <div className="mt-8 flex w-full gap-3">
        <Link href="/" className="flex-1">
          <Button variant="outline" fullWidth>
            Back to home
          </Button>
        </Link>
        <Link href={`/orders/${order.id}`} className="flex-1">
          <Button fullWidth>Track order</Button>
        </Link>
      </div>
    </Container>
  );
}

export default function OrderConfirmationPage() {
  return (
    <ProtectedRoute>
      <OrderConfirmationContent />
    </ProtectedRoute>
  );
}
