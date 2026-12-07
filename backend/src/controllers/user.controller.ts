import User from "@/models/User";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";

export const getMyProfile = catchAsync(async (req, res) => {
  const user = await User.findById(req.auth!.sub).populate("addresses").populate("defaultAddress");
  if (!user) throw ApiError.notFound("User not found");
  sendSuccess(res, 200, user);
});

export const updateMyProfile = catchAsync(async (req, res) => {
  const { name, email, language } = req.body;
  const user = await User.findByIdAndUpdate(
    req.auth!.sub,
    { $set: { name, email, language } },
    { new: true, runValidators: true }
  );
  if (!user) throw ApiError.notFound("User not found");
  sendSuccess(res, 200, user);
});

export const toggleWishlistItem = catchAsync(async (req, res) => {
  const { foodId } = req.params;
  const user = await User.findById(req.auth!.sub);
  if (!user) throw ApiError.notFound("User not found");

  const index = user.wishlist.findIndex((id) => id.toString() === foodId);
  if (index === -1) user.wishlist.push(foodId as never);
  else user.wishlist.splice(index, 1);

  await user.save();
  sendSuccess(res, 200, user.wishlist);
});

export const getMyWishlist = catchAsync(async (req, res) => {
  const user = await User.findById(req.auth!.sub).populate("wishlist");
  if (!user) throw ApiError.notFound("User not found");
  sendSuccess(res, 200, user.wishlist);
});
