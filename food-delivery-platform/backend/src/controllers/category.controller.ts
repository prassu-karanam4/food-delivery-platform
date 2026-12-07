import Category from "@/models/Category";
import Food from "@/models/Food";
import User from "@/models/User";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";

async function resolveOwnedRestaurantId(userId: string): Promise<string> {
  const user = await User.findById(userId);
  if (!user?.restaurant) throw ApiError.notFound("No restaurant linked to this account");
  return user.restaurant.toString();
}

export const listCategoriesForRestaurant = catchAsync(async (req, res) => {
  const categories = await Category.find({ restaurant: req.params.restaurantId }).sort({ sortOrder: 1 });
  sendSuccess(res, 200, categories);
});

export const createCategory = catchAsync(async (req, res) => {
  const restaurantId = await resolveOwnedRestaurantId(req.auth!.sub);
  const category = await Category.create({ ...req.body, restaurant: restaurantId });
  sendSuccess(res, 201, category);
});

export const deleteCategory = catchAsync(async (req, res) => {
  const restaurantId = await resolveOwnedRestaurantId(req.auth!.sub);

  const inUse = await Food.exists({ category: req.params.id, restaurant: restaurantId });
  if (inUse) throw ApiError.conflict("Move or delete dishes in this category before removing it");

  const category = await Category.findOneAndDelete({ _id: req.params.id, restaurant: restaurantId });
  if (!category) throw ApiError.notFound("Category not found");

  sendSuccess(res, 200, { message: "Category deleted" });
});
