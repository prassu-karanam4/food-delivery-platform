import DeliveryPartner from "@/models/DeliveryPartner";
import Order from "@/models/Order";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";
import { generateOtp, storeOtp, verifyOtp as checkOtp } from "@/utils/otp";
import { signAuthTokens } from "@/utils/jwt";
import { getSocketServer } from "@/config/socket";
import { emitOrderStatusUpdate } from "@/sockets/orderSocket";
import { logger } from "@/config/logger";

export const sendDeliveryOtp = catchAsync(async (req, res) => {
  const { phoneNumber } = req.body;
  const otp = generateOtp();
  await storeOtp(`delivery:${phoneNumber}`, otp);
  logger.info(`Delivery partner OTP for ${phoneNumber}: ${otp}`);
  sendSuccess(res, 200, { message: "OTP sent", ...(process.env.NODE_ENV !== "production" ? { devOtp: otp } : {}) });
});

export const verifyDeliveryOtp = catchAsync(async (req, res) => {
  const { phoneNumber, otp } = req.body;

  const isValid = await checkOtp(`delivery:${phoneNumber}`, otp);
  if (!isValid) throw ApiError.unauthorized("Incorrect or expired OTP");

  let partner = await DeliveryPartner.findOne({ phoneNumber });
  if (!partner) {
    partner = await DeliveryPartner.create({ phoneNumber, name: "New Partner" });
  }
  if (partner.isBlocked) throw ApiError.forbidden("Your account has been suspended");

  const tokens = signAuthTokens({ sub: partner.id, role: "delivery" });
  sendSuccess(res, 200, { partner, ...tokens });
});

export const getMyProfile = catchAsync(async (req, res) => {
  const partner = await DeliveryPartner.findById(req.auth!.sub);
  if (!partner) throw ApiError.notFound("Partner not found");
  sendSuccess(res, 200, partner);
});

export const updateMyProfile = catchAsync(async (req, res) => {
  const partner = await DeliveryPartner.findByIdAndUpdate(
    req.auth!.sub,
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!partner) throw ApiError.notFound("Partner not found");
  sendSuccess(res, 200, partner);
});

export const toggleOnlineStatus = catchAsync(async (req, res) => {
  const partner = await DeliveryPartner.findById(req.auth!.sub);
  if (!partner) throw ApiError.notFound("Partner not found");

  partner.isOnline = !partner.isOnline;
  await partner.save();
  sendSuccess(res, 200, partner);
});

/** Orders confirmed/preparing, unassigned, and not previously rejected by this partner. */
export const getAvailableOrders = catchAsync(async (req, res) => {
  const partnerId = req.auth!.sub;

  const orders = await Order.find({
    status: { $in: ["confirmed", "preparing"] },
    deliveryPartner: null,
    rejectedByPartners: { $ne: partnerId },
  })
    .populate("restaurant", "name area image")
    .sort({ createdAt: 1 })
    .limit(50);

  sendSuccess(res, 200, orders);
});

export const acceptOrder = catchAsync(async (req, res) => {
  const partnerId = req.auth!.sub;
  const { id: orderId } = req.params;

  const order = await Order.findOneAndUpdate(
    { _id: orderId, deliveryPartner: null },
    { $set: { deliveryPartner: partnerId } },
    { new: true }
  );
  if (!order) throw ApiError.conflict("This order has already been accepted by another partner");

  sendSuccess(res, 200, order);
});

export const rejectOrder = catchAsync(async (req, res) => {
  const partnerId = req.auth!.sub;
  const { id: orderId } = req.params;

  const order = await Order.findByIdAndUpdate(
    orderId,
    { $addToSet: { rejectedByPartners: partnerId } },
    { new: true }
  );
  if (!order) throw ApiError.notFound("Order not found");

  sendSuccess(res, 200, order);
});

export const markPickedUp = catchAsync(async (req, res) => {
  const partnerId = req.auth!.sub;
  const { id: orderId } = req.params;

  const order = await Order.findOneAndUpdate(
    { _id: orderId, deliveryPartner: partnerId },
    { $set: { status: "out-for-delivery" }, $push: { statusHistory: { status: "out-for-delivery" } } },
    { new: true }
  );
  if (!order) throw ApiError.notFound("Order not found or not assigned to you");

  emitOrderStatusUpdate(getSocketServer(), order.id, { status: order.status, updatedAt: new Date().toISOString() });
  sendSuccess(res, 200, order);
});

export const confirmDelivery = catchAsync(async (req, res) => {
  const partnerId = req.auth!.sub;
  const { id: orderId } = req.params;
  const { otp } = req.body;

  const order = await Order.findOne({ _id: orderId, deliveryPartner: partnerId }).select("+deliveryOtp");
  if (!order) throw ApiError.notFound("Order not found or not assigned to you");
  if (order.deliveryOtp !== otp) throw ApiError.badRequest("Incorrect delivery OTP");

  order.status = "delivered";
  order.statusHistory.push({ status: "delivered", at: new Date() });
  await order.save();

  await DeliveryPartner.findByIdAndUpdate(partnerId, { $inc: { totalDeliveries: 1 } });

  const io = getSocketServer();
  emitOrderStatusUpdate(io, order.id, { status: "delivered", updatedAt: new Date().toISOString() });

  sendSuccess(res, 200, { message: "Delivery confirmed" });
});

export const getMyDeliveryHistory = catchAsync(async (req, res) => {
  const partnerId = req.auth!.sub;
  const orders = await Order.find({
    deliveryPartner: partnerId,
    status: { $in: ["delivered", "cancelled"] },
  })
    .populate("restaurant", "name")
    .sort({ createdAt: -1 });

  sendSuccess(res, 200, orders);
});
