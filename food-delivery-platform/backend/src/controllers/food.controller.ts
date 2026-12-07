import Food from "@/models/Food";
import User from "@/models/User";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";
import { getOrSetCache, invalidateCache } from "@/config/redis";

async function resolveOwnedRestaurantId(userId: string): Promise<string> {
  const user = await User.findById(userId);
  if (!user?.restaurant) throw ApiError.notFound("No restaurant linked to this account");
  return user.restaurant.toString();
}

export const listFoodForRestaurant = catchAsync(async (req, res) => {
  const { restaurantId } = req.params;

  // A restaurant's menu is read constantly (every visit to its page) and
  // written rarely (only when a vendor edits it) — a short cache with
  // explicit invalidation on write is a clear win here.
  const food = await getOrSetCache(`menu:${restaurantId}`, 60, () =>
    Food.find({ restaurant: restaurantId, isAvailable: true }).populate("category", "name sortOrder")
  );
  sendSuccess(res, 200, food);
});

export const searchFood = catchAsync(async (req, res) => {
  const { search } = req.query as { search?: string };
  if (!search) return sendSuccess(res, 200, []);

  const food = await Food.find({ $text: { $search: search }, isAvailable: true })
    .populate("restaurant", "name area")
    .limit(30);
  sendSuccess(res, 200, food);
});

export const listMyMenu = catchAsync(async (req, res) => {
  const restaurantId = await resolveOwnedRestaurantId(req.auth!.sub);
  const food = await Food.find({ restaurant: restaurantId }).populate("category", "name");
  sendSuccess(res, 200, food);
});

export const createFood = catchAsync(async (req, res) => {
  const restaurantId = await resolveOwnedRestaurantId(req.auth!.sub);
  const { categoryId, ...rest } = req.body;

  const food = await Food.create({ ...rest, category: categoryId, restaurant: restaurantId });
  await invalidateCache(`menu:${restaurantId}`);
  sendSuccess(res, 201, food);
});

export const updateFood = catchAsync(async (req, res) => {
  const restaurantId = await resolveOwnedRestaurantId(req.auth!.sub);
  const { categoryId, ...rest } = req.body;

  const food = await Food.findOneAndUpdate(
    { _id: req.params.id, restaurant: restaurantId },
    { $set: { ...rest, ...(categoryId ? { category: categoryId } : {}) } },
    { new: true, runValidators: true }
  );
  if (!food) throw ApiError.notFound("Dish not found");
  await invalidateCache(`menu:${restaurantId}`);
  sendSuccess(res, 200, food);
});

export const deleteFood = catchAsync(async (req, res) => {
  const restaurantId = await resolveOwnedRestaurantId(req.auth!.sub);
  const food = await Food.findOneAndDelete({ _id: req.params.id, restaurant: restaurantId });
  if (!food) throw ApiError.notFound("Dish not found");
  await invalidateCache(`menu:${restaurantId}`);
  sendSuccess(res, 200, { message: "Dish deleted" });
});

export const toggleAvailability = catchAsync(async (req, res) => {
  const restaurantId = await resolveOwnedRestaurantId(req.auth!.sub);
  const food = await Food.findOne({ _id: req.params.id, restaurant: restaurantId });
  if (!food) throw ApiError.notFound("Dish not found");

  food.isAvailable = !food.isAvailable;
  await food.save();
  await invalidateCache(`menu:${restaurantId}`);
  sendSuccess(res, 200, food);
});
