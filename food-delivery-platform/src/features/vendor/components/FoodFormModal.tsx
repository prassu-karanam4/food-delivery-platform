"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAppSelector } from "@/hooks/useAppStore";
import type { FoodCategory } from "@/features/restaurants/types";
import type { VendorMenuItem } from "@/features/vendor/types";

export interface FoodFormValues {
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  image: string;
  category: FoodCategory;
  isVeg: boolean;
  isBestseller: boolean;
}

interface FoodFormModalProps {
  open: boolean;
  initialValues?: VendorMenuItem | null;
  onClose: () => void;
  onSubmit: (values: FoodFormValues) => void;
}

const DEFAULT_VALUES: FoodFormValues = {
  name: "",
  description: "",
  price: 0,
  discountPrice: undefined,
  image: "",
  category: "Main Course",
  isVeg: true,
  isBestseller: false,
};

export function FoodFormModal({ open, initialValues, onClose, onSubmit }: FoodFormModalProps) {
  const categories = useAppSelector((s) => s.vendor.categories);
  const [values, setValues] = useState<FoodFormValues>(DEFAULT_VALUES);

  useEffect(() => {
    if (open) {
      setValues(
        initialValues
          ? {
              name: initialValues.name,
              description: initialValues.description,
              price: initialValues.price,
              discountPrice: initialValues.discountPrice,
              image: initialValues.image,
              category: initialValues.category,
              isVeg: initialValues.isVeg,
              isBestseller: Boolean(initialValues.isBestseller),
            }
          : { ...DEFAULT_VALUES, category: categories[0] ?? "Main Course" }
      );
    }
  }, [open, initialValues, categories]);

  const isValid = values.name.trim().length > 1 && values.price > 0 && values.image.trim().length > 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSubmit(values);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-dark/50 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 32 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface p-6 shadow-raised sm:rounded-3xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-dark">
                {initialValues ? "Edit dish" : "Add a new dish"}
              </h2>
              <button onClick={onClose} aria-label="Close">
                <X className="h-5 w-5 text-muted" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-dark">Dish name</label>
                <input
                  required
                  value={values.name}
                  onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-dark">Description</label>
                <textarea
                  rows={2}
                  value={values.description}
                  onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
                  className="w-full resize-none rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-dark">Price (₹)</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={values.price || ""}
                    onChange={(e) => setValues((v) => ({ ...v, price: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-dark">Discount price (₹)</label>
                  <input
                    type="number"
                    min={1}
                    value={values.discountPrice ?? ""}
                    onChange={(e) =>
                      setValues((v) => ({
                        ...v,
                        discountPrice: e.target.value ? Number(e.target.value) : undefined,
                      }))
                    }
                    placeholder="Optional"
                    className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-dark">Image URL</label>
                <input
                  required
                  value={values.image}
                  onChange={(e) => setValues((v) => ({ ...v, image: e.target.value }))}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-dark">Category</label>
                <select
                  value={values.category}
                  onChange={(e) => setValues((v) => ({ ...v, category: e.target.value as FoodCategory }))}
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm text-dark">
                  <input
                    type="checkbox"
                    checked={values.isVeg}
                    onChange={(e) => setValues((v) => ({ ...v, isVeg: e.target.checked }))}
                    className="h-4 w-4 accent-primary"
                  />
                  Vegetarian
                </label>
                <label className="flex items-center gap-2 text-sm text-dark">
                  <input
                    type="checkbox"
                    checked={values.isBestseller}
                    onChange={(e) => setValues((v) => ({ ...v, isBestseller: e.target.checked }))}
                    className="h-4 w-4 accent-primary"
                  />
                  Mark as bestseller
                </label>
              </div>

              <Button type="submit" fullWidth size="lg" className="mt-2" disabled={!isValid}>
                {initialValues ? "Save changes" : "Add dish"}
              </Button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
