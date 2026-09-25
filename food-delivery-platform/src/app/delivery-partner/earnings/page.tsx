"use client";

import { Calendar, IndianRupee, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatCard } from "@/features/vendor/components/StatCard";
import { useMyDeliveryHistory } from "@/features/delivery/hooks/useDeliveryOrders";
import { getDerivedStatus } from "@/features/orders/utils";
import { calculateEarningForOrder, isThisWeek, isToday } from "@/features/delivery/utils";
import { formatCurrency } from "@/lib/utils";

export default function DeliveryEarningsPage() {
  const history = useMyDeliveryHistory();
  const deliveredOrders = history.filter((o) => getDerivedStatus(o) === "delivered");

  const todayEarnings = deliveredOrders.filter((o) => isToday(o.createdAt)).reduce((s, o) => s + calculateEarningForOrder(o), 0);
  const weekEarnings = deliveredOrders.filter((o) => isThisWeek(o.createdAt)).reduce((s, o) => s + calculateEarningForOrder(o), 0);
  const totalEarnings = deliveredOrders.reduce((s, o) => s + calculateEarningForOrder(o), 0);

  return (
    <div className="p-4 sm:p-6">
      <h1 className="font-display text-xl font-bold text-dark">Earnings</h1>
      <p className="mt-1 text-sm text-muted">A flat per-delivery rate is used for this demo.</p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Today" value={formatCurrency(todayEarnings)} icon={IndianRupee} tone="success" />
        <StatCard label="This week" value={formatCurrency(weekEarnings)} icon={Calendar} tone="primary" />
        <StatCard label="All time" value={formatCurrency(totalEarnings)} icon={TrendingUp} tone="primary" />
      </div>

      <Card className="mt-6">
        <p className="text-sm font-semibold text-dark">{deliveredOrders.length} deliveries completed</p>
        <p className="mt-1 text-xs text-muted">
          Real payout breakdowns (distance-based fares, surge, tips, incentives) will replace this flat rate once
          the backend and maps integration (Phases 7 &amp; 9) are in place.
        </p>
      </Card>
    </div>
  );
}
