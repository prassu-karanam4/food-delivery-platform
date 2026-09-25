"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Megaphone, Plus, Ticket, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateMessage";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { addCoupon, removeCoupon, toggleCoupon, updateProfile } from "@/features/vendor/vendorSlice";
import { cn } from "@/lib/utils";

export default function VendorOffersPage() {
  const dispatch = useAppDispatch();
  const coupons = useAppSelector((s) => s.vendor.coupons);
  const offerText = useAppSelector((s) => s.vendor.profile.offerText);

  const [bannerInput, setBannerInput] = useState(offerText);
  const [form, setForm] = useState({ code: "", discountPercent: "", maxDiscount: "", minOrderValue: "" });

  const handleAddCoupon = (e: FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.discountPercent || !form.maxDiscount || !form.minOrderValue) return;

    dispatch(
      addCoupon({
        id: crypto.randomUUID(),
        code: form.code.trim().toUpperCase(),
        discountPercent: Number(form.discountPercent),
        maxDiscount: Number(form.maxDiscount),
        minOrderValue: Number(form.minOrderValue),
        isActive: true,
      })
    );
    setForm({ code: "", discountPercent: "", maxDiscount: "", minOrderValue: "" });
  };

  const handleSaveBanner = (e: FormEvent) => {
    e.preventDefault();
    dispatch(updateProfile({ offerText: bannerInput.trim() }));
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Offers &amp; coupons</h1>
      <p className="mt-1 text-sm text-muted">Run a listing banner offer and manage your own coupon codes.</p>

      <Card className="mt-6">
        <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-dark">
          <Megaphone className="h-4 w-4 text-primary" /> Listing banner
        </h2>
        <form onSubmit={handleSaveBanner} className="flex gap-2">
          <input
            value={bannerInput}
            onChange={(e) => setBannerInput(e.target.value)}
            placeholder="e.g. 50% OFF up to ₹100"
            className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
          />
          <Button type="submit" variant="outline">
            Save
          </Button>
        </form>
        <p className="mt-2 text-xs text-muted">Shows on your restaurant card across search and home.</p>
      </Card>

      <Card className="mt-4">
        <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-dark">
          <Ticket className="h-4 w-4 text-primary" /> Add a coupon
        </h2>
        <form onSubmit={handleAddCoupon} className="grid grid-cols-2 gap-3">
          <input
            value={form.code}
            onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
            placeholder="Code (e.g. SPICE50)"
            className="col-span-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
          />
          <input
            type="number"
            min={1}
            max={100}
            value={form.discountPercent}
            onChange={(e) => setForm((f) => ({ ...f, discountPercent: e.target.value }))}
            placeholder="Discount %"
            className="rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
          />
          <input
            type="number"
            min={1}
            value={form.maxDiscount}
            onChange={(e) => setForm((f) => ({ ...f, maxDiscount: e.target.value }))}
            placeholder="Max discount ₹"
            className="rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
          />
          <input
            type="number"
            min={0}
            value={form.minOrderValue}
            onChange={(e) => setForm((f) => ({ ...f, minOrderValue: e.target.value }))}
            placeholder="Min order value ₹"
            className="col-span-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
          />
          <Button type="submit" className="col-span-2" leftIcon={<Plus className="h-4 w-4" />}>
            Add coupon
          </Button>
        </form>
      </Card>

      {coupons.length === 0 ? (
        <Card className="mt-4">
          <EmptyState title="No coupons yet" description="Add a coupon to attract more orders." />
        </Card>
      ) : (
        <div className="mt-4 space-y-2.5">
          {coupons.map((coupon) => (
            <Card key={coupon.id} className={cn("flex items-center justify-between", !coupon.isActive && "opacity-60")}>
              <div>
                <p className="text-sm font-bold text-dark">{coupon.code}</p>
                <p className="text-xs text-muted">
                  {coupon.discountPercent}% off up to ₹{coupon.maxDiscount} · Min order ₹{coupon.minOrderValue}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => dispatch(toggleCoupon(coupon.id))}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-semibold",
                    coupon.isActive ? "bg-success/10 text-success" : "bg-dark/5 text-muted"
                  )}
                >
                  {coupon.isActive ? "Active" : "Paused"}
                </button>
                <button
                  onClick={() => dispatch(removeCoupon(coupon.id))}
                  aria-label="Delete coupon"
                  className="text-muted hover:text-error"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
