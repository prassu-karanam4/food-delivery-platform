"use client";

import { Eye, EyeOff, Star } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/StateMessage";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { toggleReviewVisibility } from "@/features/admin/adminSlice";
import { cn } from "@/lib/utils";

export default function AdminReviewsPage() {
  const dispatch = useAppDispatch();
  const reviews = useAppSelector((s) => s.admin.reviews);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Reviews</h1>
      <p className="mt-1 text-sm text-muted">Moderate customer reviews across all restaurants.</p>

      {reviews.length === 0 ? (
        <Card className="mt-6">
          <EmptyState title="No reviews yet" description="Customer reviews will appear here for moderation." />
        </Card>
      ) : (
        <div className="mt-6 space-y-2.5">
          {reviews.map((review) => (
            <Card key={review.id} className={cn(review.isHidden && "opacity-60")}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-dark">{review.restaurantName}</p>
                  <p className="text-xs text-muted">{review.customerName}</p>
                </div>
                <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-warning">
                  <Star className="h-3.5 w-3.5 fill-warning" /> {review.rating}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted">{review.comment}</p>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                <p className="text-xs text-muted">
                  {new Date(review.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </p>
                <button
                  onClick={() => dispatch(toggleReviewVisibility(review.id))}
                  className="flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-dark"
                >
                  {review.isHidden ? (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Show review
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Hide review
                    </>
                  )}
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
