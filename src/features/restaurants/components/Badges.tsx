import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function VegBadge({ isVeg, className }: { isVeg: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "flex h-4 w-4 items-center justify-center rounded-[3px] border-2",
        isVeg ? "border-success" : "border-error",
        className
      )}
      aria-label={isVeg ? "Vegetarian" : "Non-vegetarian"}
      title={isVeg ? "Vegetarian" : "Non-vegetarian"}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", isVeg ? "bg-success" : "bg-error")} />
    </span>
  );
}

export function RatingBadge({ rating, className }: { rating: number; className?: string }) {
  const tone = rating >= 4.3 ? "bg-success" : rating >= 3.5 ? "bg-warning" : "bg-error";
  return (
    <span
      className={cn(
        "flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold text-white",
        tone,
        className
      )}
    >
      {rating.toFixed(1)}
      <Star className="h-3 w-3 fill-white" />
    </span>
  );
}
