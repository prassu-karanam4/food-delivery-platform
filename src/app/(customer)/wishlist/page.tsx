"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/StateMessage";
import { VegBadge } from "@/features/restaurants/components/Badges";
import { AddToCartControls } from "@/features/cart/components/AddToCartControls";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { toggleWishlist } from "@/features/wishlist/wishlistSlice";
import { getFoodById, getRestaurantById } from "@/features/restaurants/data/mockData";
import { formatCurrency } from "@/lib/utils";

function WishlistContent() {
  const dispatch = useAppDispatch();
  const foodIds = useAppSelector((s) => s.wishlist.foodIds);
  const wishlistedFood = foodIds.map((id) => getFoodById(id)).filter((f): f is NonNullable<typeof f> => Boolean(f));

  if (wishlistedFood.length === 0) {
    return (
      <Container size="sm" className="py-16">
        <EmptyState
          title="Your wishlist is empty"
          description="Tap the heart on any dish to save it here for later."
        />
      </Container>
    );
  }

  return (
    <Container size="sm" className="py-8">
      <h1 className="font-display text-2xl font-bold text-dark">Your wishlist</h1>

      <div className="mt-5 space-y-3">
        {wishlistedFood.map((food) => {
          const restaurant = getRestaurantById(food.restaurantId);
          if (!restaurant) return null;
          return (
            <div key={food.id} className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-3 shadow-soft">
              <Link href={`/restaurants/${restaurant.id}`} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                <Image src={food.image} alt={food.name} fill sizes="64px" className="object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <VegBadge isVeg={food.isVeg} />
                <Link href={`/restaurants/${restaurant.id}`}>
                  <p className="mt-1 truncate text-sm font-semibold text-dark">{food.name}</p>
                </Link>
                <p className="truncate text-xs text-muted">{restaurant.name}</p>
                <p className="mt-0.5 text-sm font-bold text-dark">
                  {formatCurrency(food.discountPrice ?? food.price)}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <button
                  onClick={() => dispatch(toggleWishlist(food.id))}
                  aria-label="Remove from wishlist"
                  className="text-error"
                >
                  <Heart className="h-5 w-5 fill-error" />
                </button>
                <AddToCartControls food={food} restaurant={restaurant} />
              </div>
            </div>
          );
        })}
      </div>
    </Container>
  );
}

export default function WishlistPage() {
  return (
    <ProtectedRoute>
      <WishlistContent />
    </ProtectedRoute>
  );
}
