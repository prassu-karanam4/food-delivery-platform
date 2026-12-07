"use client";

import { AlertCircle, CreditCard } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateMessage";
import { SimpleBarChart } from "@/features/vendor/components/SimpleBarChart";
import { useAppSelector } from "@/hooks/useAppStore";
import { getDerivedStatus } from "@/features/orders/utils";
import { formatCurrency } from "@/lib/utils";

const METHOD_LABELS: Record<string, string> = {
  cod: "Cash on Delivery",
  upi: "UPI",
  card: "Card",
  wallet: "Wallet",
};

export default function AdminPaymentsPage() {
  const orders = useAppSelector((s) => s.orders.items);

  const totalTransacted = orders.reduce((sum, o) => sum + o.pricing.total, 0);
  const byMethod = orders.reduce<Record<string, number>>((acc, o) => {
    acc[o.paymentMethod] = (acc[o.paymentMethod] ?? 0) + o.pricing.total;
    return acc;
  }, {});

  const cancelledOrders = orders.filter((o) => getDerivedStatus(o) === "cancelled");

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Payments</h1>
      <p className="mt-1 text-sm text-muted">
        Total transacted: <span className="font-semibold text-dark">{formatCurrency(totalTransacted)}</span>
      </p>

      <Card className="mt-6">
        <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-dark">
          <CreditCard className="h-4 w-4 text-primary" /> By payment method
        </h2>
        {Object.keys(byMethod).length === 0 ? (
          <p className="text-sm text-muted">No transactions yet.</p>
        ) : (
          <SimpleBarChart
            data={Object.entries(byMethod).map(([method, total]) => ({
              label: METHOD_LABELS[method] ?? method,
              value: total,
            }))}
            valueFormatter={formatCurrency}
          />
        )}
      </Card>

      <Card className="mt-4">
        <h2 className="mb-1 flex items-center gap-2 font-display text-base font-bold text-dark">
          <AlertCircle className="h-4 w-4 text-warning" /> Refunds
        </h2>
        <p className="mb-3 text-xs text-muted">
          {cancelledOrders.length} cancelled order{cancelledOrders.length === 1 ? "" : "s"} may need a refund.
          Actual gateway refund calls (Razorpay/Stripe) are wired up in Phase 8 — this view tracks which
          orders would need one.
        </p>
        {cancelledOrders.length === 0 ? (
          <EmptyState title="No refunds pending" description="Cancelled orders will show up here." />
        ) : (
          <div className="space-y-2">
            {cancelledOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5">
                <span className="text-sm text-dark">#{order.id.slice(0, 8).toUpperCase()}</span>
                <span className="text-sm font-semibold text-dark">{formatCurrency(order.pricing.total)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
