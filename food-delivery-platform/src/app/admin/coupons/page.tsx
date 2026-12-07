"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Info, Plus, Ticket, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateMessage";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { addPlatformCoupon, removePlatformCoupon, togglePlatformCoupon } from "@/features/admin/adminSlice";
import { cn } from "@/lib/utils";
import type { PlatformCoupon } from "@/features/admin/types";

export default function AdminCouponsPage() {
  const dispatch = useAppDispatch();
  const coupons = useAppSelector((s) => s.admin.coupons);

  const [form, setForm] = useState({
    code: "",
    description: "",
    discountPercent: "",
    maxDiscount: "",
    minOrderValue: "",
    scope: "platform-wide" as PlatformCoupon["scope"],
  });

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.discountPercent || !form.maxDiscount) return;

    dispatch(
      addPlatformCoupon({
        id: crypto.randomUUID(),
        code: form.code.trim().toUpperCase(),
        description: form.description.trim() || `${form.discountPercent}% off`,
        discountPercent: Number(form.discountPercent),
        maxDiscount: Number(form.maxDiscount),
        minOrderValue: Number(form.minOrderValue || 0),
        isActive: true,
        scope: form.scope,
      })
    );
    setForm({ code: "", description: "", discountPercent: "", maxDiscount: "", minOrderValue: "", scope: "platform-wide" });
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Coupons &amp; offers</h1>
      <p className="mt-1 text-sm text-muted">Platform-wide promotions, separate from each restaurant&apos;s own coupons.</p>

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-primary-light px-3.5 py-2.5 text-xs text-primary">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          These are managed here for the admin view; wiring them live into checkout happens once the backend
          (Phase 7) unifies platform and restaurant offer data.
        </span>
      </div>

      <Card className="mt-4">
        <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-dark">
          <Ticket className="h-4 w-4 text-primary" /> Add a coupon
        </h2>
        <form onSubmit={handleAdd} className="grid grid-cols-2 gap-3">
          <input
            value={form.code}
            onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
            placeholder="Code"
            className="col-span-2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
          />
          <input
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Description"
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
            className="rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
          />
          <select
            value={form.scope}
            onChange={(e) => setForm((f) => ({ ...f, scope: e.target.value as PlatformCoupon["scope"] }))}
            className="rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary"
          >
            <option value="platform-wide">Platform-wide</option>
            <option value="new-users">New users only</option>
          </select>
          <Button type="submit" className="col-span-2" leftIcon={<Plus className="h-4 w-4" />}>
            Add coupon
          </Button>
        </form>
      </Card>

      {coupons.length === 0 ? (
        <Card className="mt-4">
          <EmptyState title="No coupons yet" description="Add a platform-wide coupon to attract more orders." />
        </Card>
      ) : (
        <div className="mt-4 space-y-2.5">
          {coupons.map((coupon) => (
            <Card key={coupon.id} className={cn("flex items-center justify-between", !coupon.isActive && "opacity-60")}>
              <div>
                <p className="text-sm font-bold text-dark">{coupon.code}</p>
                <p className="text-xs text-muted">{coupon.description}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {coupon.discountPercent}% off up to ₹{coupon.maxDiscount} · Min ₹{coupon.minOrderValue} ·{" "}
                  {coupon.scope === "platform-wide" ? "All users" : "New users"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <button
                  onClick={() => dispatch(togglePlatformCoupon(coupon.id))}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-semibold",
                    coupon.isActive ? "bg-success/10 text-success" : "bg-dark/5 text-muted"
                  )}
                >
                  {coupon.isActive ? "Active" : "Paused"}
                </button>
                <button
                  onClick={() => dispatch(removePlatformCoupon(coupon.id))}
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
