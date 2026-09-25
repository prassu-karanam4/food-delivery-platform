"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { Plus, Star, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateMessage";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { VegBadge } from "@/features/restaurants/components/Badges";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { addMenuItem, deleteMenuItem, updateMenuItem } from "@/features/vendor/vendorSlice";
import { formatCurrency } from "@/lib/utils";
import type { VendorMenuItem } from "@/features/vendor/types";
import type { FoodFormValues } from "@/features/vendor/components/FoodFormModal";

// Only needed once a vendor actually opens the add/edit form — most visits
// to this page are just browsing the existing menu.
const FoodFormModal = dynamic(
  () => import("@/features/vendor/components/FoodFormModal").then((m) => m.FoodFormModal),
  { ssr: false }
);

export default function VendorMenuPage() {
  const dispatch = useAppDispatch();
  const menuItems = useAppSelector((s) => s.vendor.menuItems);
  const restaurantId = useAppSelector((s) => s.vendorAuth.user?.restaurantId);

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<VendorMenuItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const groups = new Map<string, VendorMenuItem[]>();
    for (const item of menuItems) {
      const list = groups.get(item.category) ?? [];
      list.push(item);
      groups.set(item.category, list);
    }
    return Array.from(groups.entries());
  }, [menuItems]);

  const openAddForm = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  const openEditForm = (item: VendorMenuItem) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const handleSubmit = (values: FoodFormValues) => {
    if (editingItem) {
      dispatch(updateMenuItem({ ...editingItem, ...values }));
    } else if (restaurantId) {
      dispatch(
        addMenuItem({
          id: crypto.randomUUID(),
          restaurantId,
          rating: 0,
          ratingCount: 0,
          isAvailable: true,
          ...values,
        })
      );
    }
    setFormOpen(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark">Menu</h1>
          <p className="mt-1 text-sm text-muted">Add, edit, or remove dishes from your menu.</p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openAddForm}>
          Add dish
        </Button>
      </div>

      {menuItems.length === 0 ? (
        <Card className="mt-6">
          <EmptyState
            title="No dishes yet"
            description="Add your first dish to start appearing in customer search."
            actionLabel="Add dish"
            onAction={openAddForm}
          />
        </Card>
      ) : (
        grouped.map(([category, items]) => (
          <div key={category} className="mt-6">
            <h2 className="mb-3 font-display text-base font-bold text-dark">{category}</h2>
            <div className="space-y-3">
              {items.map((item) => (
                <Card key={item.id} className="flex items-center gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                    <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <VegBadge isVeg={item.isVeg} />
                    <p className="mt-1 truncate text-sm font-semibold text-dark">{item.name}</p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                      <span>{formatCurrency(item.discountPrice ?? item.price)}</span>
                      {item.isBestseller && (
                        <span className="flex items-center gap-0.5 font-semibold text-primary">
                          <Star className="h-3 w-3 fill-primary" /> Bestseller
                        </span>
                      )}
                      {!item.isAvailable && <span className="font-semibold text-error">Out of stock</span>}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button variant="outline" size="sm" onClick={() => openEditForm(item)}>
                      Edit
                    </Button>
                    <button
                      onClick={() => setDeletingId(item.id)}
                      aria-label="Delete dish"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-error/30 text-error"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}

      <FoodFormModal
        open={formOpen}
        initialValues={editingItem}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deletingId !== null}
        title="Delete this dish?"
        description="This will remove it from your menu immediately. This can't be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) dispatch(deleteMenuItem(deletingId));
          setDeletingId(null);
        }}
      />
    </div>
  );
}
