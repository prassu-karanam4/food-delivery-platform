"use client";

import { Bike, Star } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { toggleDeliveryPartnerStatus } from "@/features/admin/adminSlice";
import { cn } from "@/lib/utils";

export default function AdminDeliveryPartnersPage() {
  const dispatch = useAppDispatch();
  const partners = useAppSelector((s) => s.admin.deliveryPartners);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Delivery partners</h1>
      <p className="mt-1 text-sm text-muted">{partners.length} riders on the platform.</p>

      <div className="mt-6 space-y-2.5">
        {partners.map((partner) => (
          <Card key={partner.id} className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
              <Bike className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-dark">{partner.name}</p>
              <p className="text-xs text-muted">
                {partner.phone} · {partner.vehicleType}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-warning">
                <Star className="h-3 w-3 fill-warning" /> {partner.rating} · {partner.totalDeliveries} deliveries
              </p>
            </div>
            <button
              onClick={() => dispatch(toggleDeliveryPartnerStatus(partner.id))}
              className={cn(
                "shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold",
                partner.status === "active" ? "bg-success/10 text-success" : "bg-error/10 text-error"
              )}
            >
              {partner.status === "active" ? "Active" : "Blocked"}
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}
