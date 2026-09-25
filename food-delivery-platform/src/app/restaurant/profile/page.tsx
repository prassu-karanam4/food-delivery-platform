"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import { Save } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { updateProfile } from "@/features/vendor/vendorSlice";

export default function VendorProfilePage() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((s) => s.vendor.profile);
  const vendorUser = useAppSelector((s) => s.vendorAuth.user);

  const [form, setForm] = useState({
    name: profile.name,
    cuisines: profile.cuisines.join(", "),
    area: profile.area,
    image: profile.image,
    priceForTwo: profile.priceForTwo,
    deliveryTimeMinutes: profile.deliveryTimeMinutes,
  });
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    dispatch(
      updateProfile({
        name: form.name.trim(),
        cuisines: form.cuisines.split(",").map((c) => c.trim()).filter(Boolean),
        area: form.area.trim(),
        image: form.image.trim(),
        priceForTwo: Number(form.priceForTwo),
        deliveryTimeMinutes: Number(form.deliveryTimeMinutes),
      })
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Restaurant profile</h1>
      <p className="mt-1 text-sm text-muted">
        Signed in as {vendorUser?.email} · {vendorUser?.ownerName}
      </p>

      <Card className="mt-6">
        <div className="relative h-40 w-full overflow-hidden rounded-2xl">
          {form.image && <Image src={form.image} alt={form.name} fill sizes="480px" className="object-cover" />}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-dark">Restaurant name</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-dark">Cuisines (comma separated)</label>
            <input
              value={form.cuisines}
              onChange={(e) => setForm((f) => ({ ...f, cuisines: e.target.value }))}
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-dark">Cover image URL</label>
            <input
              value={form.image}
              onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-dark">Area</label>
            <input
              value={form.area}
              onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-dark">Price for two (₹)</label>
              <input
                type="number"
                min={0}
                value={form.priceForTwo}
                onChange={(e) => setForm((f) => ({ ...f, priceForTwo: Number(e.target.value) }))}
                className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-dark">Delivery time (mins)</label>
              <input
                type="number"
                min={0}
                value={form.deliveryTimeMinutes}
                onChange={(e) => setForm((f) => ({ ...f, deliveryTimeMinutes: Number(e.target.value) }))}
                className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary"
              />
            </div>
          </div>

          <Button type="submit" leftIcon={<Save className="h-4 w-4" />}>
            {saved ? "Saved!" : "Save changes"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
