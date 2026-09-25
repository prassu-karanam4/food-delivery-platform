import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Loading";
import { RestaurantCard } from "@/features/restaurants/components/RestaurantCard";
import { OfferCard } from "@/features/restaurants/components/OfferCard";
import { fetchCuisineCategories, fetchOffers, fetchRestaurants } from "@/services/restaurant.service";

export async function CategoriesSection() {
  const categories = await fetchCuisineCategories();
  return (
    <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
      {categories.map((cat) => (
        <Link key={cat.id} href={`/search?cuisine=${encodeURIComponent(cat.name)}`}>
          <Card hoverable className="flex min-w-[104px] flex-col items-center gap-2 py-5 text-center">
            <span className="text-3xl">{cat.emoji}</span>
            <span className="text-sm font-medium text-dark">{cat.name}</span>
          </Card>
        </Link>
      ))}
    </div>
  );
}

export function CategoriesSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-[104px] min-w-[104px] rounded-2xl" />
      ))}
    </div>
  );
}

export async function OffersSection() {
  const offers = await fetchOffers();
  return (
    <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
      {offers.map((offer) => (
        <OfferCard key={offer.id} offer={offer} />
      ))}
    </div>
  );
}

export function OffersSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-20 rounded-2xl" />
      ))}
    </div>
  );
}

export async function RestaurantsSection() {
  const restaurants = await fetchRestaurants();
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {restaurants.map((restaurant) => (
        <RestaurantCard key={restaurant.id} restaurant={restaurant} />
      ))}
    </div>
  );
}
