"use client";

import { Banknote, CreditCard, Smartphone, Wallet } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { PaymentMethod } from "@/features/orders/types";

const METHODS: { value: PaymentMethod; label: string; description: string; icon: typeof Banknote }[] = [
  { value: "upi", label: "UPI", description: "Pay via Google Pay, PhonePe, Paytm", icon: Smartphone },
  { value: "card", label: "Credit / Debit Card", description: "Visa, Mastercard, RuPay", icon: CreditCard },
  { value: "wallet", label: "Wallet", description: "FastBite Wallet balance", icon: Wallet },
  { value: "cod", label: "Cash on Delivery", description: "Pay when your order arrives", icon: Banknote },
];

interface PaymentMethodSelectorProps {
  selected: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
}

/**
 * UI-only selector. The actual gateway call (Razorpay Checkout widget,
 * signature verification) lives in services/payment.service.ts — it runs
 * live once a backend order + auth bridge exist, and simulates otherwise.
 * See .env.example for the reserved gateway keys.
 */
export function PaymentMethodSelector({ selected, onSelect }: PaymentMethodSelectorProps) {
  return (
    <div className="space-y-2.5">
      {METHODS.map(({ value, label, description, icon: Icon }) => (
        <Card
          key={value}
          onClick={() => onSelect(value)}
          className={cn(
            "flex cursor-pointer items-center gap-3 transition-colors",
            selected === value && "border-primary bg-primary-light"
          )}
        >
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              selected === value ? "bg-primary text-white" : "bg-dark/5 text-muted"
            )}
          >
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-dark">{label}</p>
            <p className="text-xs text-muted">{description}</p>
          </div>
          <span
            className={cn(
              "h-4 w-4 shrink-0 rounded-full border-2",
              selected === value ? "border-primary bg-primary" : "border-border"
            )}
          />
        </Card>
      ))}
    </div>
  );
}
