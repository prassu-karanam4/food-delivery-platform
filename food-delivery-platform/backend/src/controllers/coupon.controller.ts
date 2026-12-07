import Coupon from "@/models/Coupon";
import User from "@/models/User";
import Order from "@/models/Order";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";

/** Used at checkout to check a coupon before placing the order. */
export const validateCoupon = catchAsync(async (req, res) => {
  const { code, subtotal, restaurantId } = req.body;
  const customerId = req.auth!.sub;

  const coupon = await Coupon.findOne({
    code: code.toUpperCase(),
    isActive: true,
    $or: [{ restaurant: restaurantId ?? null }, { restaurant: null }],
  });
  if (!coupon) throw ApiError.notFound("Invalid or inactive coupon code");

  if (coupon.validTill && coupon.validTill < new Date()) throw ApiError.badRequest("This coupon has expired");
  if (subtotal < coupon.minOrderValue) {
    throw ApiError.badRequest(`Add items worth ₹${coupon.minOrderValue - subtotal} more to use this code`);
  }
  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    throw ApiError.badRequest("This coupon has reached its usage limit");
  }
  if (coupon.newUsersOnly) {
    const priorOrders = await Order.countDocuments({ customer: customerId });
    if (priorOrders > 0) throw ApiError.badRequest("This coupon is valid for new customers only");
  }

  const discount = Math.min((subtotal * coupon.discountPercent) / 100, coupon.maxDiscount);
  sendSuccess(res, 200, { coupon, discount: Math.round(discount) });
});

/** Restaurant-owner coupons are scoped to their restaurant; admin coupons are platform-wide (restaurant: null). */
export const createCoupon = catchAsync(async (req, res) => {
  const isAdmin = req.auth!.role === "admin";
  let restaurantId: string | null = null;

  if (!isAdmin) {
    const user = await User.findById(req.auth!.sub);
    if (!user?.restaurant) throw ApiError.notFound("No restaurant linked to this account");
    restaurantId = user.restaurant.toString();
  }

  const coupon = await Coupon.create({ ...req.body, code: req.body.code.toUpperCase(), restaurant: restaurantId });
  sendSuccess(res, 201, coupon);
});

export const listCoupons = catchAsync(async (req, res) => {
  const isAdmin = req.auth!.role === "admin";
  let filter = {};

  if (!isAdmin) {
    const user = await User.findById(req.auth!.sub);
    if (!user?.restaurant) throw ApiError.notFound("No restaurant linked to this account");
    filter = { restaurant: user.restaurant };
  }

  const coupons = await Coupon.find(filter).sort({ createdAt: -1 });
  sendSuccess(res, 200, coupons);
});

export const toggleCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw ApiError.notFound("Coupon not found");

  coupon.isActive = !coupon.isActive;
  await coupon.save();
  sendSuccess(res, 200, coupon);
});

export const deleteCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw ApiError.notFound("Coupon not found");
  sendSuccess(res, 200, { message: "Coupon deleted" });
});
