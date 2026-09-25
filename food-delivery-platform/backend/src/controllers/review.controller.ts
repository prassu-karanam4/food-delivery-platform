import Review from "@/models/Review";
import Order from "@/models/Order";
import Restaurant from "@/models/Restaurant";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";

export const createReview = catchAsync(async (req, res) => {
  const customerId = req.auth!.sub;
  const { orderId, rating, comment } = req.body;

  const order = await Order.findOne({ _id: orderId, customer: customerId, status: "delivered" });
  if (!order) throw ApiError.notFound("Delivered order not found for this account");

  const existing = await Review.findOne({ order: orderId });
  if (existing) throw ApiError.conflict("You've already reviewed this order");

  const review = await Review.create({
    restaurant: order.restaurant,
    order: order.id,
    customer: customerId,
    rating,
    comment,
  });

  // Keep the restaurant's aggregate rating in sync.
  const stats = await Review.aggregate([
    { $match: { restaurant: order.restaurant, isHidden: false } },
    { $group: { _id: null, avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  if (stats[0]) {
    await Restaurant.findByIdAndUpdate(order.restaurant, {
      $set: { rating: Math.round(stats[0].avgRating * 10) / 10, ratingCount: stats[0].count },
    });
  }

  sendSuccess(res, 201, review);
});

export const listReviewsForRestaurant = catchAsync(async (req, res) => {
  const reviews = await Review.find({ restaurant: req.params.restaurantId, isHidden: false })
    .populate("customer", "name")
    .sort({ createdAt: -1 })
    .limit(50);
  sendSuccess(res, 200, reviews);
});

/** Admin only. */
export const listAllReviews = catchAsync(async (_req, res) => {
  const reviews = await Review.find()
    .populate("customer", "name")
    .populate("restaurant", "name")
    .sort({ createdAt: -1 })
    .limit(200);
  sendSuccess(res, 200, reviews);
});

export const toggleReviewVisibility = catchAsync(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw ApiError.notFound("Review not found");

  review.isHidden = !review.isHidden;
  await review.save();
  sendSuccess(res, 200, review);
});
