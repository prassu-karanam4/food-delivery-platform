"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateMessage";
import { VegBadge } from "@/features/restaurants/components/Badges";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { incrementItem, decrementItem, removeItem, applyCoupon, removeCoupon } from "@/features/cart/cartSlice";
import { calculatePricing, findApplicableCoupon } from "@/features/cart/pricing";
import { formatCurrency } from "@/lib/utils";

export default function CartPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { items, restaurantName, appliedCouponCode } = useAppSelector((s) => s.cart);
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);

  const pricing = calculatePricing(items, appliedCouponCode);

  if (items.length === 0) {
    return (
      <Container size="sm" className="py-16">
        <EmptyState
          title="Your cart is empty"
          description="Browse restaurants and add a few dishes to get started."
          actionLabel="Explore restaurants"
          onAction={() => router.push("/")}
        />
      </Container>
    );
  }

  const handleApplyCoupon = () => {
    const { offer, error } = findApplicableCoupon(couponInput, pricing.subtotal);
    if (error) {
      setCouponError(error);
      return;
    }
    setCouponError(null);
    dispatch(applyCoupon(offer!.code));
    setCouponInput("");
  };

  return (
    <Container size="sm" className="py-8">
      <h1 className="font-display text-2xl font-bold text-dark">Your cart</h1>
      <p className="mt-1 text-sm text-muted">Ordering from {restaurantName}</p>

      <Card className="mt-5">
        {items.map((item) => (
          <div key={item.foodId} className="flex items-center gap-3 border-b border-border py-3 last:border-0">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
              <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <VegBadge isVeg={item.isVeg} />
              <p className="mt-1 truncate text-sm font-semibold text-dark">{item.name}</p>
              <p className="text-xs text-muted">{formatCurrency(item.price)}</p>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-primary-light px-2 py-1.5 text-primary">
              <button onClick={() => dispatch(decrementItem(item.foodId))} aria-label="Decrease quantity">
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[1.25rem] text-center text-sm font-bold">{item.quantity}</span>
              <button onClick={() => dispatch(incrementItem(item.foodId))} aria-label="Increase quantity">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              onClick={() => dispatch(removeItem(item.foodId))}
              aria-label="Remove item"
              className="text-muted hover:text-error"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </Card>

      {/* Coupon */}
      <Card className="mt-4">
        {appliedCouponCode ? (
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold text-success">
              <Tag className="h-4 w-4" /> {appliedCouponCode} applied
            </span>
            <button
              onClick={() => dispatch(removeCoupon())}
              className="flex items-center gap-1 text-xs font-semibold text-muted"
            >
              Remove <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <div>
            <div className="flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
              />
              <Button variant="outline" onClick={handleApplyCoupon} disabled={!couponInput.trim()}>
                Apply
              </Button>
            </div>
            {couponError && <p className="mt-1.5 text-xs text-error">{couponError}</p>}
            <p className="mt-2 text-xs text-muted">
              Try <span className="font-semibold text-dark">WELCOME50</span> or{" "}
              <span className="font-semibold text-dark">FASTBITE20</span> —{" "}
              <Link href="/offers" className="font-semibold text-primary">
                see all offers
              </Link>
            </p>
          </div>
        )}
      </Card>

      {/* Price breakdown */}
      <Card className="mt-4 space-y-2">
        <div className="flex justify-between text-sm text-muted">
          <span>Item total</span>
          <span>{formatCurrency(pricing.subtotal)}</span>
        </div>
        {pricing.discount > 0 && (
          <div className="flex justify-between text-sm text-success">
            <span>Coupon discount</span>
            <span>-{formatCurrency(pricing.discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm text-muted">
          <span>Delivery fee</span>
          <span>{pricing.deliveryFee === 0 ? "FREE" : formatCurrency(pricing.deliveryFee)}</span>
        </div>
        <div className="flex justify-between text-sm text-muted">
          <span>Platform fee</span>
          <span>{formatCurrency(pricing.platformFee)}</span>
        </div>
        <div className="flex justify-between text-sm text-muted">
          <span>Taxes</span>
          <span>{formatCurrency(pricing.taxes)}</span>
        </div>
        <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-bold text-dark">
          <span>To pay</span>
          <span>{formatCurrency(pricing.total)}</span>
        </div>
      </Card>

      <Button
        fullWidth
        size="lg"
        className="mt-6"
        leftIcon={<ShoppingBag className="h-4 w-4" />}
        onClick={() => router.push("/checkout")}
      >
        Proceed to checkout
      </Button>
    </Container>
  );
}
