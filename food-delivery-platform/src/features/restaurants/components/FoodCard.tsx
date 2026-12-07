"use client";

import Image from "next/image";
import { Star } from "lucide-react";
import { VegBadge } from "@/features/restaurants/components/Badges";
import { AddToCartControls } from "@/features/cart/components/AddToCartControls";
import { formatCurrency } from "@/lib/utils";
import type { FoodItem, Restaurant } from "@/features/restaurants/types";

interface FoodCardProps {
  food: FoodItem;
  restaurant: Pick<Restaurant, "id" | "name">;
  onOpenDetails: (food: FoodItem) => void;
}

export function FoodCard({ food, restaurant, onOpenDetails }: FoodCardProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-4 last:border-0">
      <div className="min-w-0 flex-1">
        <VegBadge isVeg={food.isVeg} />
        <button onClick={() => onOpenDetails(food)} className="mt-1.5 block text-left">
          <h4 className="font-display text-sm font-semibold text-dark">{food.name}</h4>
        </button>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted">
          <span className="flex items-center gap-0.5">
            <Star className="h-3 w-3 fill-warning text-warning" /> {food.rating}
          </span>
          {food.isBestseller && <span className="font-semibold text-primary">Bestseller</span>}
        </div>
        <div className="mt-1.5">
          {food.discountPrice ? (
            <span className="flex items-center gap-2">
              <span className="text-sm font-bold text-dark">{formatCurrency(food.discountPrice)}</span>
              <span className="text-xs text-muted line-through">{formatCurrency(food.price)}</span>
            </span>
          ) : (
            <span className="text-sm font-bold text-dark">{formatCurrency(food.price)}</span>
          )}
        </div>
        <button onClick={() => onOpenDetails(food)} className="mt-1.5 line-clamp-2 text-left text-xs text-muted">
          {food.description}
        </button>
      </div>

      <div className="flex shrink-0 flex-col items-center gap-2">
        <button
          onClick={() => onOpenDetails(food)}
          className="relative h-24 w-24 overflow-hidden rounded-2xl border border-border sm:h-28 sm:w-28"
        >
          <Image src={food.image} alt={food.name} fill sizes="112px" className="object-cover" />
        </button>
        <AddToCartControls food={food} restaurant={restaurant} />
      </div>
    </div>
  );
}
