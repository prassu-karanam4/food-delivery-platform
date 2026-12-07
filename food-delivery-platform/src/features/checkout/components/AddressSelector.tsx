"use client";

import { useState } from "react";
import { Briefcase, Home as HomeIcon, MapPin as MapPinIcon, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AddressForm } from "@/features/location/components/AddressForm";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { addAddress, setActiveAddress } from "@/features/location/locationSlice";
import { cn } from "@/lib/utils";
import type { Address, AddressLabel } from "@/features/location/types";

const LABEL_ICONS: Record<AddressLabel, typeof HomeIcon> = {
  Home: HomeIcon,
  Work: Briefcase,
  Other: MapPinIcon,
};

export function AddressSelector() {
  const dispatch = useAppDispatch();
  const addresses = useAppSelector((s) => s.location.addresses);
  const activeAddressId = useAppSelector((s) => s.location.activeAddressId);
  const currentCoordinates = useAppSelector((s) => s.location.currentCoordinates);
  const [isAdding, setIsAdding] = useState(addresses.length === 0);

  const handleAddAddress = (address: Omit<Address, "id">) => {
    const id = crypto.randomUUID();
    dispatch(addAddress({ ...address, id }));
    dispatch(setActiveAddress(id));
    setIsAdding(false);
  };

  if (isAdding) {
    return (
      <div>
        <AddressForm coordinates={currentCoordinates} isSubmitting={false} onSubmit={handleAddAddress} />
        {addresses.length > 0 && (
          <button
            onClick={() => setIsAdding(false)}
            className="mt-3 text-sm font-semibold text-muted hover:text-dark"
          >
            Use a saved address instead
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {addresses.map((address) => {
        const Icon = LABEL_ICONS[address.label];
        const isActive = address.id === activeAddressId;
        return (
          <Card
            key={address.id}
            onClick={() => dispatch(setActiveAddress(address.id))}
            className={cn("flex cursor-pointer items-start gap-3", isActive && "border-primary bg-primary-light")}
          >
            <span
              className={cn(
                "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                isActive ? "bg-primary text-white" : "bg-dark/5 text-muted"
              )}
            >
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-dark">{address.label}</p>
              <p className="truncate text-sm text-muted">
                {address.line1}
                {address.line2 ? `, ${address.line2}` : ""}, {address.city}, {address.state} - {address.pincode}
              </p>
            </div>
          </Card>
        );
      })}

      <Button variant="outline" fullWidth leftIcon={<Plus className="h-4 w-4" />} onClick={() => setIsAdding(true)}>
        Add new address
      </Button>
    </div>
  );
}
