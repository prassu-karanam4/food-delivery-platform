import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";
import { getOrSetCache, invalidateCache } from "@/config/redis";

export const listRestaurants = catchAsync(async (req, res) => {
  const { search, cuisine } = req.query as { search?: string; cuisine?: string };

  const filter: Record<string, unknown> = { isActive: true };
  if (search) filter.$text = { $search: search };
  if (cuisine) filter.cuisines = cuisine;

  const restaurants = search
    ? await Restaurant.find(filter).limit(50)
    : await getOrSetCache(`restaurants:list:${cuisine ?? "all"}`, 60, () =>
        Restaurant.find(filter).sort({ rating: -1 }).limit(50)
      );

  sendSuccess(res, 200, restaurants);
});

export const getRestaurantById = catchAsync(async (req, res) => {
  const restaurant = await Restaurant.findOne({ _id: req.params.id, isActive: true });
  if (!restaurant) throw ApiError.notFound("Restaurant not found");
  sendSuccess(res, 200, restaurant);
});

/** For the restaurant dashboard — resolves the caller's own restaurant from their user record. */
export const getMyRestaurant = catchAsync(async (req, res) => {
  const user = await User.findById(req.auth!.sub);
  if (!user?.restaurant) throw ApiError.notFound("No restaurant linked to this account");

  const restaurant = await Restaurant.findById(user.restaurant);
  if (!restaurant) throw ApiError.notFound("Restaurant not found");
  sendSuccess(res, 200, restaurant);
});

export const updateMyRestaurant = catchAsync(async (req, res) => {
  const user = await User.findById(req.auth!.sub);
  if (!user?.restaurant) throw ApiError.notFound("No restaurant linked to this account");

  const restaurant = await Restaurant.findByIdAndUpdate(
    user.restaurant,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  await invalidateCache("restaurants:list:*");
  sendSuccess(res, 200, restaurant);
});

/** Admin only. */
export const setRestaurantActiveStatus = catchAsync(async (req, res) => {
  const { isActive } = req.body as { isActive: boolean };
  const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, { $set: { isActive } }, { new: true });
  if (!restaurant) throw ApiError.notFound("Restaurant not found");

  await invalidateCache("restaurants:list:*");
  sendSuccess(res, 200, restaurant);
});

export const setCommissionRate = catchAsync(async (req, res) => {
  const { commissionRate } = req.body as { commissionRate: number };
  const restaurant = await Restaurant.findByIdAndUpdate(
    req.params.id,
    { $set: { commissionRate } },
    { new: true, runValidators: true }
  );
  if (!restaurant) throw ApiError.notFound("Restaurant not found");
  sendSuccess(res, 200, restaurant);
});
