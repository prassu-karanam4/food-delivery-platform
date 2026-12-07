import Offer from "@/models/Offer";
import User from "@/models/User";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";

async function resolveOwnedRestaurantId(userId: string): Promise<string> {
  const user = await User.findById(userId);
  if (!user?.restaurant) throw ApiError.notFound("No restaurant linked to this account");
  return user.restaurant.toString();
}

export const listOffersForRestaurant = catchAsync(async (req, res) => {
  const offers = await Offer.find({ restaurant: req.params.restaurantId, isActive: true });
  sendSuccess(res, 200, offers);
});

export const createOffer = catchAsync(async (req, res) => {
  const restaurantId = await resolveOwnedRestaurantId(req.auth!.sub);
  const offer = await Offer.create({ ...req.body, restaurant: restaurantId });
  sendSuccess(res, 201, offer);
});

export const listMyOffers = catchAsync(async (req, res) => {
  const restaurantId = await resolveOwnedRestaurantId(req.auth!.sub);
  const offers = await Offer.find({ restaurant: restaurantId }).sort({ createdAt: -1 });
  sendSuccess(res, 200, offers);
});

export const toggleOffer = catchAsync(async (req, res) => {
  const restaurantId = await resolveOwnedRestaurantId(req.auth!.sub);
  const offer = await Offer.findOne({ _id: req.params.id, restaurant: restaurantId });
  if (!offer) throw ApiError.notFound("Offer not found");

  offer.isActive = !offer.isActive;
  await offer.save();
  sendSuccess(res, 200, offer);
});

export const deleteOffer = catchAsync(async (req, res) => {
  const restaurantId = await resolveOwnedRestaurantId(req.auth!.sub);
  const offer = await Offer.findOneAndDelete({ _id: req.params.id, restaurant: restaurantId });
  if (!offer) throw ApiError.notFound("Offer not found");
  sendSuccess(res, 200, { message: "Offer deleted" });
});
