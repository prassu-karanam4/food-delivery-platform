import Address from "@/models/Address";
import User from "@/models/User";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";

export const listMyAddresses = catchAsync(async (req, res) => {
  const addresses = await Address.find({ user: req.auth!.sub }).sort({ isDefault: -1, createdAt: -1 });
  sendSuccess(res, 200, addresses);
});

export const createAddress = catchAsync(async (req, res) => {
  const userId = req.auth!.sub;
  const address = await Address.create({ ...req.body, user: userId });

  await User.findByIdAndUpdate(userId, {
    $push: { addresses: address.id },
    ...(req.body.isDefault ? { $set: { defaultAddress: address.id } } : {}),
  });

  sendSuccess(res, 201, address);
});

export const updateAddress = catchAsync(async (req, res) => {
  const address = await Address.findOneAndUpdate(
    { _id: req.params.id, user: req.auth!.sub },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!address) throw ApiError.notFound("Address not found");

  if (req.body.isDefault) {
    await User.findByIdAndUpdate(req.auth!.sub, { $set: { defaultAddress: address.id } });
  }

  sendSuccess(res, 200, address);
});

export const deleteAddress = catchAsync(async (req, res) => {
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.auth!.sub });
  if (!address) throw ApiError.notFound("Address not found");

  await User.findByIdAndUpdate(req.auth!.sub, { $pull: { addresses: address.id } });
  sendSuccess(res, 200, { message: "Address deleted" });
});
