import Image from "next/image";
import Link from "next/link";
import { Clock, Leaf } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { RatingBadge } from "@/features/restaurants/components/Badges";
import type { Restaurant } from "@/features/restaurants/types";

export function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  return (
    <Link href={`/restaurants/${restaurant.id}`}>
      <Card hoverable padded={false} className="overflow-hidden">
        <div className="relative aspect-[4/3] w-full overflow-hidden">
          <Image
            src={restaurant.image}
            alt={restaurant.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover"
          />
          {restaurant.offerText && (
            <span className="absolute bottom-0 left-0 right-0 bg-gradient-brand px-2.5 py-1.5 text-center text-xs font-semibold text-white">
              {restaurant.offerText}
            </span>
          )}
          {restaurant.isPromoted && (
            <span className="absolute left-2 top-2 rounded-md bg-dark/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              AD
            </span>
          )}
        </div>

        <div className="space-y-1 p-3.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate font-display text-sm font-bold text-dark">{restaurant.name}</h3>
            <RatingBadge rating={restaurant.rating} className="shrink-0" />
          </div>
          <p className="truncate text-xs text-muted">{restaurant.cuisines.join(", ")}</p>
          <div className="flex items-center justify-between text-xs text-muted">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> {restaurant.deliveryTimeMinutes} mins
            </span>
            <span>₹{restaurant.priceForTwo} for two</span>
          </div>
          {restaurant.isPureVeg && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success">
              <Leaf className="h-3 w-3" /> Pure veg
            </span>
          )}
        </div>
      </Card>
    </Link>
  );
}
