"use client";

import { useMemo, useState } from "react";
import { FoodCard } from "@/features/restaurants/components/FoodCard";
import { FoodDetailSheet } from "@/features/restaurants/components/FoodDetailSheet";
import { cn } from "@/lib/utils";
import type { FoodItem, Restaurant } from "@/features/restaurants/types";

interface RestaurantMenuProps {
  restaurant: Restaurant;
  menu: FoodItem[];
}

export function RestaurantMenu({ restaurant, menu }: RestaurantMenuProps) {
  const [activeCategory, setActiveCategory] = useState<string | "all">("all");
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);

  const categories = useMemo(() => Array.from(new Set(menu.map((f) => f.category))), [menu]);

  const grouped = useMemo(() => {
    const source = activeCategory === "all" ? menu : menu.filter((f) => f.category === activeCategory);
    const groups = new Map<string, FoodItem[]>();
    for (const item of source) {
      const list = groups.get(item.category) ?? [];
      list.push(item);
      groups.set(item.category, list);
    }
    return Array.from(groups.entries());
  }, [menu, activeCategory]);

  return (
    <div className="mt-8">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveCategory("all")}
          className={cn(
            "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
            activeCategory === "all" ? "border-primary bg-primary-light text-primary" : "border-border text-muted"
          )}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              activeCategory === cat ? "border-primary bg-primary-light text-primary" : "border-border text-muted"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {grouped.map(([category, items]) => (
        <div key={category} className="mt-6">
          <h3 className="font-display text-base font-bold text-dark">
            {category} <span className="font-normal text-muted">({items.length})</span>
          </h3>
          <div>
            {items.map((food) => (
              <FoodCard key={food.id} food={food} restaurant={restaurant} onOpenDetails={setSelectedFood} />
            ))}
          </div>
        </div>
      ))}

      <FoodDetailSheet food={selectedFood} restaurant={restaurant} onClose={() => setSelectedFood(null)} />
    </div>
  );
}
