"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Plus, Tags, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/StateMessage";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { addCategory, removeCategory } from "@/features/vendor/vendorSlice";

export default function VendorCategoriesPage() {
  const dispatch = useAppDispatch();
  const categories = useAppSelector((s) => s.vendor.categories);
  const menuItems = useAppSelector((s) => s.vendor.menuItems);
  const [newCategory, setNewCategory] = useState("");

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    dispatch(addCategory(trimmed));
    setNewCategory("");
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Categories</h1>
      <p className="mt-1 text-sm text-muted">Organize your menu into sections customers can browse.</p>

      <Card className="mt-6">
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="e.g. Combos, Soups"
            className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
          />
          <Button type="submit" leftIcon={<Plus className="h-4 w-4" />} disabled={!newCategory.trim()}>
            Add
          </Button>
        </form>
      </Card>

      {categories.length === 0 ? (
        <Card className="mt-4">
          <EmptyState title="No categories yet" description="Add a category to start organizing your menu." />
        </Card>
      ) : (
        <div className="mt-4 space-y-2.5">
          {categories.map((category) => {
            const itemCount = menuItems.filter((i) => i.category === category).length;
            return (
              <Card key={category} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-medium text-dark">
                  <Tags className="h-4 w-4 text-primary" />
                  {category}
                  <span className="text-xs text-muted">({itemCount} dishes)</span>
                </span>
                <button
                  onClick={() => dispatch(removeCategory(category))}
                  disabled={itemCount > 0}
                  aria-label="Remove category"
                  className="text-muted hover:text-error disabled:cursor-not-allowed disabled:opacity-30"
                  title={itemCount > 0 ? "Move or delete dishes in this category first" : "Remove category"}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
