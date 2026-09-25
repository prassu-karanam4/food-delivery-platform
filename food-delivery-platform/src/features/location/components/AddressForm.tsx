"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Briefcase, Home as HomeIcon, MapPin as MapPinIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { Address, AddressLabel, Coordinates } from "@/features/location/types";

const LABELS: { value: AddressLabel; icon: typeof HomeIcon }[] = [
  { value: "Home", icon: HomeIcon },
  { value: "Work", icon: Briefcase },
  { value: "Other", icon: MapPinIcon },
];

interface AddressFormProps {
  coordinates: Coordinates | null;
  isSubmitting: boolean;
  onSubmit: (address: Omit<Address, "id">) => void;
}

export function AddressForm({ coordinates, isSubmitting, onSubmit }: AddressFormProps) {
  const [label, setLabel] = useState<AddressLabel>("Home");
  const [form, setForm] = useState({ line1: "", line2: "", city: "", state: "", pincode: "" });
  const [touched, setTouched] = useState(false);

  const isValid = form.line1.trim().length > 3 && form.city.trim() && form.pincode.trim().length === 6;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;

    onSubmit({
      label,
      line1: form.line1.trim(),
      line2: form.line2.trim() || undefined,
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      latitude: coordinates?.latitude ?? 0,
      longitude: coordinates?.longitude ?? 0,
      isDefault: true,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm">
      <h1 className="font-display text-2xl font-bold text-dark">Confirm your address</h1>
      <p className="mt-1.5 text-sm text-muted">
        {coordinates
          ? "We've pinned your current location — fill in the details below."
          : "Add the address we should deliver to."}
      </p>

      {coordinates && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-primary-light px-3.5 py-2.5 text-xs text-primary">
          <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
          <span>
            Detected near {coordinates.latitude.toFixed(4)}, {coordinates.longitude.toFixed(4)}
          </span>
        </div>
      )}

      <div className="mt-5 flex gap-2">
        {LABELS.map(({ value, icon: Icon }) => (
          <button
            type="button"
            key={value}
            onClick={() => setLabel(value)}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 rounded-xl border py-2.5 text-xs font-medium transition-colors",
              label === value ? "border-primary bg-primary-light text-primary" : "border-border text-muted"
            )}
          >
            <Icon className="h-4 w-4" />
            {value}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        <input
          placeholder="Flat / House no., building, street"
          value={form.line1}
          onChange={(e) => setForm((f) => ({ ...f, line1: e.target.value }))}
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-3 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
        />
        <input
          placeholder="Landmark (optional)"
          value={form.line2}
          onChange={(e) => setForm((f) => ({ ...f, line2: e.target.value }))}
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-3 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
        />
        <div className="flex gap-3">
          <input
            placeholder="City"
            value={form.city}
            onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
            className="w-1/2 rounded-xl border border-border bg-surface px-3.5 py-3 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
          />
          <input
            placeholder="State"
            value={form.state}
            onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
            className="w-1/2 rounded-xl border border-border bg-surface px-3.5 py-3 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
          />
        </div>
        <input
          placeholder="Pincode"
          inputMode="numeric"
          maxLength={6}
          value={form.pincode}
          onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value.replace(/\D/g, "") }))}
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-3 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
        />
      </div>
      {touched && !isValid && (
        <p className="mt-2 text-xs text-error">Fill in the address line, city, and a 6-digit pincode.</p>
      )}

      <Button type="submit" fullWidth size="lg" className="mt-6" isLoading={isSubmitting} disabled={!isValid}>
        Save &amp; continue
      </Button>
    </form>
  );
}
