"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Star, X } from "lucide-react";
import { VegBadge } from "@/features/restaurants/components/Badges";
import { AddToCartControls } from "@/features/cart/components/AddToCartControls";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { toggleWishlist } from "@/features/wishlist/wishlistSlice";
import { formatCurrency, cn } from "@/lib/utils";
import type { FoodItem, Restaurant } from "@/features/restaurants/types";

interface FoodDetailSheetProps {
  food: FoodItem | null;
  restaurant: Pick<Restaurant, "id" | "name">;
  onClose: () => void;
}

export function FoodDetailSheet({ food, restaurant, onClose }: FoodDetailSheetProps) {
  const dispatch = useAppDispatch();
  const isWishlisted = useAppSelector((s) => (food ? s.wishlist.foodIds.includes(food.id) : false));

  return (
    <AnimatePresence>
      {food && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-dark/50 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-surface shadow-raised sm:rounded-3xl"
          >
            <div className="relative aspect-[16/10] w-full">
              <Image src={food.image} alt={food.name} fill sizes="480px" className="object-cover sm:rounded-t-3xl" />
              <button
                onClick={onClose}
                aria-label="Close"
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-surface/90 text-dark shadow-soft"
              >
                <X className="h-4 w-4" />
              </button>
              <button
                onClick={() => dispatch(toggleWishlist(food.id))}
                aria-label="Toggle wishlist"
                className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-surface/90 text-dark shadow-soft"
              >
                <Heart className={cn("h-4 w-4", isWishlisted && "fill-error text-error")} />
              </button>
            </div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <VegBadge isVeg={food.isVeg} />
                  <h2 className="font-display text-lg font-bold text-dark">{food.name}</h2>
                </div>
              </div>

              <div className="mt-1.5 flex items-center gap-3 text-sm text-muted">
                <span className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-warning text-warning" /> {food.rating} (
                  {food.ratingCount})
                </span>
                {food.isBestseller && <span className="font-semibold text-primary">Bestseller</span>}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted">{food.description}</p>

              <div className="mt-5 flex items-center justify-between">
                <div>
                  {food.discountPrice ? (
                    <div className="flex items-center gap-2">
                      <span className="font-display text-lg font-bold text-dark">
                        {formatCurrency(food.discountPrice)}
                      </span>
                      <span className="text-sm text-muted line-through">{formatCurrency(food.price)}</span>
                    </div>
                  ) : (
                    <span className="font-display text-lg font-bold text-dark">{formatCurrency(food.price)}</span>
                  )}
                </div>
                <AddToCartControls food={food} restaurant={restaurant} size="md" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
