import { cn } from "@/lib/utils";
import { ORDER_STATUS_LABELS } from "@/features/orders/utils";
import type { OrderStatus } from "@/features/orders/types";

const STATUS_TONE: Record<OrderStatus, string> = {
  placed: "bg-warning/10 text-warning",
  confirmed: "bg-warning/10 text-warning",
  preparing: "bg-warning/10 text-warning",
  "out-for-delivery": "bg-primary-light text-primary",
  delivered: "bg-success/10 text-success",
  cancelled: "bg-error/10 text-error",
};

export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span
      className={cn("rounded-lg px-2 py-1 text-xs font-semibold", STATUS_TONE[status], className)}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
