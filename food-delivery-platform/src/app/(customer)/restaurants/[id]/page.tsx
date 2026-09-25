import Image from "next/image";
import { notFound } from "next/navigation";
import { Clock, IndianRupee, MapPin, Star } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { RestaurantMenu } from "@/features/restaurants/components/RestaurantMenu";
import { fetchMenuByRestaurant, fetchRestaurantById } from "@/services/restaurant.service";

export default async function RestaurantDetailPage({ params }: { params: { id: string } }) {
  const restaurant = await fetchRestaurantById(params.id);
  if (!restaurant) notFound();

  const menu = await fetchMenuByRestaurant(restaurant.id);

  return (
    <>
      <div className="relative h-48 w-full sm:h-64">
        <Image src={restaurant.image} alt={restaurant.name} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-dark" />
      </div>

      <Container size="md" className="-mt-10 relative pb-16">
        <div className="rounded-3xl border border-border bg-surface p-5 shadow-raised">
          <h1 className="font-display text-2xl font-bold text-dark">{restaurant.name}</h1>
          <p className="mt-1 text-sm text-muted">{restaurant.cuisines.join(", ")}</p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-dark">
            <span className="flex items-center gap-1.5 rounded-lg bg-success/10 px-2 py-1 font-semibold text-success">
              <Star className="h-3.5 w-3.5 fill-success" /> {restaurant.rating} ({restaurant.ratingCount})
            </span>
            <span className="flex items-center gap-1.5 text-muted">
              <Clock className="h-4 w-4" /> {restaurant.deliveryTimeMinutes} mins
            </span>
            <span className="flex items-center gap-1.5 text-muted">
              <IndianRupee className="h-4 w-4" /> {restaurant.priceForTwo} for two
            </span>
            <span className="flex items-center gap-1.5 text-muted">
              <MapPin className="h-4 w-4" /> {restaurant.area}
            </span>
          </div>

          {restaurant.offerText && (
            <div className="mt-4 rounded-xl bg-primary-light px-3.5 py-2.5 text-sm font-semibold text-primary">
              {restaurant.offerText}
            </div>
          )}
        </div>

        <RestaurantMenu restaurant={restaurant} menu={menu} />
      </Container>
    </>
  );
}
