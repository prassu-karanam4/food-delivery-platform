"use client";

import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { toggleRestaurantStatus } from "@/features/admin/adminSlice";
import { RESTAURANTS } from "@/features/restaurants/data/mockData";
import { cn } from "@/lib/utils";

export default function AdminRestaurantsPage() {
  const dispatch = useAppDispatch();
  const restaurantStatus = useAppSelector((s) => s.admin.restaurantStatus);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Restaurants</h1>
      <p className="mt-1 text-sm text-muted">{RESTAURANTS.length} restaurants listed on FastBite.</p>

      <div className="mt-6 space-y-2.5">
        {RESTAURANTS.map((restaurant) => {
          const isActive = restaurantStatus[restaurant.id] ?? true;
          return (
            <Card key={restaurant.id} className="flex items-center gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                <Image src={restaurant.image} alt={restaurant.name} fill sizes="56px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/restaurants/${restaurant.id}`} className="text-sm font-semibold text-dark hover:text-primary">
                  {restaurant.name}
                </Link>
                <p className="truncate text-xs text-muted">{restaurant.cuisines.join(", ")} · {restaurant.area}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-warning">
                  <Star className="h-3 w-3 fill-warning" /> {restaurant.rating} ({restaurant.ratingCount})
                </p>
              </div>
              <button
                onClick={() => dispatch(toggleRestaurantStatus(restaurant.id))}
                className={cn(
                  "shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold",
                  isActive ? "bg-success/10 text-success" : "bg-error/10 text-error"
                )}
              >
                {isActive ? "Active" : "Deactivated"}
              </button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
