"use client";

import { useEffect, useState } from "react";
import { Bike, CheckCircle2, ChefHat, PackageCheck, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { getDerivedStatus, ORDER_STATUS_LABELS } from "@/features/orders/utils";
import type { Order, OrderStatus } from "@/features/orders/types";

const STAGES: { status: OrderStatus; icon: typeof ShoppingBag }[] = [
  { status: "placed", icon: ShoppingBag },
  { status: "confirmed", icon: CheckCircle2 },
  { status: "preparing", icon: ChefHat },
  { status: "out-for-delivery", icon: Bike },
  { status: "delivered", icon: PackageCheck },
];

export function OrderTrackingTimeline({ order }: { order: Order }) {
  const [status, setStatus] = useState<OrderStatus>(() => getDerivedStatus(order));

  // Re-derive status periodically so the tracker advances live without a real backend.
  useEffect(() => {
    const interval = setInterval(() => setStatus(getDerivedStatus(order)), 15_000);
    return () => clearInterval(interval);
  }, [order]);

  const currentIndex = STAGES.findIndex((s) => s.status === status);

  return (
    <div>
      {STAGES.map((stage, index) => {
        const isComplete = index <= currentIndex;
        const isCurrent = index === currentIndex;
        return (
          <div key={stage.status} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                  isComplete ? "border-primary bg-primary text-white" : "border-border bg-surface text-muted"
                )}
              >
                <stage.icon className="h-4 w-4" />
              </span>
              {index < STAGES.length - 1 && (
                <span
                  className={cn("w-0.5 flex-1 my-1", isComplete ? "bg-primary" : "bg-border")}
                  style={{ minHeight: "2rem" }}
                />
              )}
            </div>
            <div className="pb-8">
              <p
                className={cn(
                  "text-sm font-semibold",
                  isComplete ? "text-dark" : "text-muted",
                  isCurrent && "text-primary"
                )}
              >
                {ORDER_STATUS_LABELS[stage.status]}
              </p>
              {isCurrent && <p className="mt-0.5 text-xs text-muted">In progress...</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
