"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Bike, Save, Star } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { updateDeliveryProfile } from "@/features/delivery/deliverySlice";
import type { VehicleType } from "@/features/delivery/types";

const VEHICLES: { value: VehicleType; label: string }[] = [
  { value: "bike", label: "Motorbike" },
  { value: "scooter", label: "Scooter" },
  { value: "bicycle", label: "Bicycle" },
];

export default function DeliveryProfilePage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.delivery.user);
  const reviews = useAppSelector((s) => s.delivery.reviews);
  const [name, setName] = useState(user?.name ?? "");
  const [vehicleType, setVehicleType] = useState<VehicleType>(user?.vehicleType ?? "bike");
  const [saved, setSaved] = useState(false);

  if (!user) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    dispatch(updateDeliveryProfile({ name: name.trim(), vehicleType }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-4 sm:p-6">
      <Card className="flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-brand text-white">
          <Bike className="h-7 w-7" />
        </span>
        <div>
          <p className="font-display text-lg font-bold text-dark">{user.name}</p>
          <p className="text-sm text-muted">{user.phoneNumber}</p>
          <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-warning">
            <Star className="h-4 w-4 fill-warning" /> {user.rating.toFixed(1)} · {user.totalDeliveries} deliveries
          </p>
        </div>
      </Card>

      <Card className="mt-4">
        <h2 className="mb-3 font-display text-base font-bold text-dark">Edit profile</h2>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-dark">Full name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-dark">Vehicle type</label>
            <div className="flex gap-2">
              {VEHICLES.map((v) => (
                <button
                  type="button"
                  key={v.value}
                  onClick={() => setVehicleType(v.value)}
                  className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    vehicleType === v.value ? "border-primary bg-primary-light text-primary" : "border-border text-muted"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
          <Button type="submit" leftIcon={<Save className="h-4 w-4" />}>
            {saved ? "Saved!" : "Save changes"}
          </Button>
        </form>
      </Card>

      <div className="mt-6">
        <h2 className="mb-3 font-display text-base font-bold text-dark">Recent ratings</h2>
        <div className="space-y-2.5">
          {reviews.map((review) => (
            <Card key={review.id}>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-dark">{review.customerName}</p>
                <span className="flex items-center gap-1 text-sm font-semibold text-warning">
                  <Star className="h-3.5 w-3.5 fill-warning" /> {review.rating}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">{review.comment}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
