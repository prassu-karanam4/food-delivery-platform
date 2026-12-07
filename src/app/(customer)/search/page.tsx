"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search as SearchIcon, X } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageLoader } from "@/components/ui/Loading";
import { EmptyState } from "@/components/ui/StateMessage";
import { RestaurantCard } from "@/features/restaurants/components/RestaurantCard";
import { VegBadge } from "@/features/restaurants/components/Badges";
import { RESTAURANTS, FOOD_ITEMS, getRestaurantById } from "@/features/restaurants/data/mockData";
import { formatCurrency } from "@/lib/utils";

function SearchContent() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? searchParams.get("cuisine") ?? "");

  const q = query.trim().toLowerCase();

  const { restaurants, food } = useMemo(() => {
    if (!q) return { restaurants: [], food: [] };
    return {
      restaurants: RESTAURANTS.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
          r.area.toLowerCase().includes(q)
      ),
      food: FOOD_ITEMS.filter((f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)),
    };
  }, [q]);

  const hasResults = restaurants.length > 0 || food.length > 0;

  return (
    <Container size="lg" className="py-6">
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-3 shadow-soft">
        <SearchIcon className="h-4 w-4 shrink-0 text-muted" />
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for restaurants, cuisines, or dishes"
          className="w-full bg-transparent text-sm text-dark outline-none placeholder:text-muted"
        />
        {query && (
          <button onClick={() => setQuery("")} aria-label="Clear search">
            <X className="h-4 w-4 text-muted" />
          </button>
        )}
      </div>

      {!q && (
        <EmptyState
          title="Search FastBite"
          description="Try a restaurant name, a cuisine like 'Biryani', or a dish like 'Pizza'."
        />
      )}

      {q && !hasResults && (
        <EmptyState
          title={`No results for "${query}"`}
          description="Try a different spelling or search for a cuisine instead, like 'Chinese' or 'Desserts'."
        />
      )}

      {restaurants.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 font-display text-lg font-bold text-dark">Restaurants</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {restaurants.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} />
            ))}
          </div>
        </div>
      )}

      {food.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 font-display text-lg font-bold text-dark">Dishes</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {food.map((item) => {
              const restaurant = getRestaurantById(item.restaurantId);
              return (
                <Link
                  key={item.id}
                  href={`/restaurants/${item.restaurantId}`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-3 shadow-soft transition-shadow hover:shadow-card"
                >
                  <VegBadge isVeg={item.isVeg} className="shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-dark">{item.name}</p>
                    <p className="truncate text-xs text-muted">{restaurant?.name}</p>
                    <p className="mt-0.5 text-xs font-semibold text-dark">
                      {formatCurrency(item.discountPrice ?? item.price)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </Container>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading search..." />}>
      <SearchContent />
    </Suspense>
  );
}
