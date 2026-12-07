"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, AlertCircle } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateMessage";
import { AddressSelector } from "@/features/checkout/components/AddressSelector";
import { PaymentMethodSelector } from "@/features/checkout/components/PaymentMethodSelector";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { calculatePricing } from "@/features/cart/pricing";
import { clearCart } from "@/features/cart/cartSlice";
import { placeOrderThunk } from "@/features/orders/ordersSlice";
import { generateDeliveryOtp } from "@/features/orders/utils";
import { getRestaurantById } from "@/features/restaurants/data/mockData";
import { processPayment, isRazorpayConfigured } from "@/services/payment.service";
import { formatCurrency } from "@/lib/utils";
import type { PaymentMethod } from "@/features/orders/types";

function CheckoutContent() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const cart = useAppSelector((s) => s.cart);
  const addresses = useAppSelector((s) => s.location.addresses);
  const activeAddressId = useAppSelector((s) => s.location.activeAddressId);
  const activeAddress = addresses.find((a) => a.id === activeAddressId);
  const authUser = useAppSelector((s) => s.auth.user);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const pricing = calculatePricing(cart.items, cart.appliedCouponCode);

  if (cart.items.length === 0) {
    return (
      <Container size="sm" className="py-16">
        <EmptyState
          title="Your cart is empty"
          description="Add items to your cart before checking out."
          actionLabel="Browse restaurants"
          onAction={() => router.push("/")}
        />
      </Container>
    );
  }

  const handlePlaceOrder = async () => {
    if (!activeAddress || !authUser) return;
    setIsPlacingOrder(true);
    setPaymentError(null);

    if (paymentMethod !== "cod") {
      const result = await processPayment({
        amount: pricing.total,
        customerName: authUser.name ?? "Customer",
        customerPhone: authUser.phoneNumber,
      });

      if (!result.success) {
        setPaymentError(result.error ?? "Payment failed. Please try again.");
        setIsPlacingOrder(false);
        return;
      }
    }

    const restaurant = getRestaurantById(cart.restaurantId!);

    const order = {
      id: crypto.randomUUID(),
      restaurantId: cart.restaurantId!,
      restaurantName: cart.restaurantName!,
      restaurantArea: restaurant?.area,
      items: cart.items,
      pricing,
      address: activeAddress,
      customerName: authUser.name ?? "Customer",
      customerPhone: authUser.phoneNumber,
      paymentMethod,
      status: "placed" as const,
      couponCode: cart.appliedCouponCode,
      createdAt: new Date().toISOString(),
      deliveryOtp: generateDeliveryOtp(),
      deliveryPartnerId: null,
      deliveryPartnerName: null,
      rejectedPartnerIds: [],
    };

    await dispatch(placeOrderThunk(order));
    dispatch(clearCart());
    router.push(`/order-confirmation/${order.id}`);
  };

  return (
    <Container size="sm" className="py-8">
      <h1 className="font-display text-2xl font-bold text-dark">Checkout</h1>

      <div className="mt-6">
        <h2 className="mb-3 font-display text-base font-semibold text-dark">Delivery address</h2>
        <AddressSelector />
      </div>

      <div className="mt-6">
        <h2 className="mb-3 font-display text-base font-semibold text-dark">Payment method</h2>
        <PaymentMethodSelector selected={paymentMethod} onSelect={setPaymentMethod} />
      </div>

      <Card className="mt-6 space-y-2">
        <h2 className="mb-1 font-display text-base font-semibold text-dark">Order summary</h2>
        <p className="text-xs text-muted">{cart.restaurantName}</p>
        {cart.items.map((item) => (
          <div key={item.foodId} className="flex justify-between text-sm text-muted">
            <span>
              {item.quantity} × {item.name}
            </span>
            <span>{formatCurrency(item.price * item.quantity)}</span>
          </div>
        ))}
        <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-bold text-dark">
          <span>Total</span>
          <span>{formatCurrency(pricing.total)}</span>
        </div>
      </Card>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-muted">
        <ShieldCheck className="h-3.5 w-3.5 text-success" />
        {isRazorpayConfigured()
          ? "Payments run through Razorpay once your account is fully connected — this demo still simulates the charge."
          : "Payments are simulated in this demo — no real charge occurs."}
      </p>

      {paymentError && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-error">
          <AlertCircle className="h-3.5 w-3.5" /> {paymentError}
        </p>
      )}

      <Button
        fullWidth
        size="lg"
        className="mt-6"
        isLoading={isPlacingOrder}
        disabled={!activeAddress || !authUser}
        onClick={handlePlaceOrder}
      >
        Place order — {formatCurrency(pricing.total)}
      </Button>
    </Container>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute>
      <CheckoutContent />
    </ProtectedRoute>
  );
}
