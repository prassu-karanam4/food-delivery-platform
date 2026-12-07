"use client";

import { useEffect } from "react";
import { LocateFixed, MapPinned } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useGeolocation } from "@/features/location/hooks/useGeolocation";

interface LocationPermissionStepProps {
  onUseCurrentLocation: () => void;
  onEnterManually: () => void;
}

export function LocationPermissionStep({ onUseCurrentLocation, onEnterManually }: LocationPermissionStepProps) {
  const { permissionStatus, requestLocation } = useGeolocation();

  // Once granted, hand control back to the parent wizard to move to the address step.
  useEffect(() => {
    if (permissionStatus === "granted") {
      onUseCurrentLocation();
    }
  }, [permissionStatus, onUseCurrentLocation]);

  return (
    <div className="w-full max-w-sm text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-primary-light text-primary">
        <MapPinned className="h-8 w-8" />
      </span>
      <h1 className="mt-4 font-display text-2xl font-bold text-dark">Enable your location</h1>
      <p className="mt-1.5 text-sm text-muted">
        We use this to show restaurants that deliver to you and to speed up checkout.
      </p>

      <Button
        fullWidth
        size="lg"
        className="mt-6"
        isLoading={permissionStatus === "requesting"}
        leftIcon={<LocateFixed className="h-4 w-4" />}
        onClick={requestLocation}
      >
        Use current location
      </Button>

      {permissionStatus === "denied" && (
        <p className="mt-3 text-xs text-error">
          Location access was denied. You can allow it later from your browser settings, or add an
          address manually below.
        </p>
      )}
      {permissionStatus === "unsupported" && (
        <p className="mt-3 text-xs text-error">
          Your browser doesn&apos;t support location access. Please add an address manually.
        </p>
      )}

      <button onClick={onEnterManually} className="mt-4 text-sm font-semibold text-muted hover:text-dark">
        Enter address manually
      </button>
    </div>
  );
}
