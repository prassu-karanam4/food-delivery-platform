"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { addItem, decrementItem, incrementItem, replaceCartWithItem } from "@/features/cart/cartSlice";
import type { FoodItem, Restaurant } from "@/features/restaurants/types";

interface AddToCartControlsProps {
  food: FoodItem;
  restaurant: Pick<Restaurant, "id" | "name">;
  size?: "sm" | "md";
}

export function AddToCartControls({ food, restaurant, size = "sm" }: AddToCartControlsProps) {
  const dispatch = useAppDispatch();
  const { restaurantId, restaurantName, items } = useAppSelector((s) => s.cart);
  const [pendingReplace, setPendingReplace] = useState(false);

  const cartItem = items.find((i) => i.foodId === food.id);
  const price = food.discountPrice ?? food.price;

  const itemPayload = {
    restaurantId: restaurant.id,
    restaurantName: restaurant.name,
    item: { foodId: food.id, name: food.name, price, image: food.image, isVeg: food.isVeg },
  };

  const handleAdd = () => {
    if (restaurantId && restaurantId !== restaurant.id) {
      setPendingReplace(true);
      return;
    }
    dispatch(addItem(itemPayload));
  };

  const confirmReplace = () => {
    dispatch(replaceCartWithItem(itemPayload));
    setPendingReplace(false);
  };

  if (cartItem) {
    return (
      <div
        className={`flex items-center justify-between gap-2 rounded-xl bg-gradient-brand text-white shadow-soft ${
          size === "sm" ? "px-2 py-1.5" : "px-3 py-2"
        }`}
      >
        <button
          onClick={() => dispatch(decrementItem(food.id))}
          aria-label="Decrease quantity"
          className="flex h-6 w-6 items-center justify-center"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-[1.25rem] text-center text-sm font-bold">{cartItem.quantity}</span>
        <button
          onClick={() => dispatch(incrementItem(food.id))}
          aria-label="Increase quantity"
          className="flex h-6 w-6 items-center justify-center"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <>
      <Button size={size === "sm" ? "sm" : "md"} onClick={handleAdd}>
        Add
      </Button>
      <ConfirmDialog
        open={pendingReplace}
        title="Start a new cart?"
        description={`Your cart has items from ${
          restaurantName ?? "another restaurant"
        }. Adding this will clear it and start a new order from ${restaurant.name}.`}
        confirmLabel="Start new cart"
        onConfirm={confirmReplace}
        onCancel={() => setPendingReplace(false)}
      />
    </>
  );
}
