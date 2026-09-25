import Order from "@/models/Order";
import Food from "@/models/Food";
import Address from "@/models/Address";
import Restaurant from "@/models/Restaurant";
import Coupon from "@/models/Coupon";
import Notification from "@/models/Notification";
import User from "@/models/User";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";
import { calculateOrderPricing } from "@/utils/pricing";
import { generateDeliveryOtp, generateOrderNumber } from "@/utils/orderCodes";
import { getPagination, paginatedMeta } from "@/utils/pagination";
import { getSocketServer } from "@/config/socket";
import { emitNewOrder, emitOrderStatusUpdate } from "@/sockets/orderSocket";

export const createOrder = catchAsync(async (req, res) => {
  const customerId = req.auth!.sub;
  const { restaurantId, items, addressId, paymentMethod, couponCode } = req.body;

  const restaurant = await Restaurant.findOne({ _id: restaurantId, isActive: true });
  if (!restaurant) throw ApiError.notFound("Restaurant not found or currently unavailable");

  const address = await Address.findOne({ _id: addressId, user: customerId });
  if (!address) throw ApiError.notFound("Delivery address not found");

  // Prices are always re-read from the database — never trust amounts sent by the client.
  const foodIds = items.map((i: { foodId: string }) => i.foodId);
  const foodDocs = await Food.find({ _id: { $in: foodIds }, restaurant: restaurantId, isAvailable: true });

  if (foodDocs.length !== items.length) {
    throw ApiError.badRequest("One or more items are unavailable or don't belong to this restaurant");
  }

  const orderItems = items.map((item: { foodId: string; quantity: number }) => {
    const food = foodDocs.find((f) => f.id === item.foodId)!;
    return {
      food: food.id,
      name: food.name,
      price: food.discountPrice ?? food.price,
      image: food.image,
      isVeg: food.isVeg,
      quantity: item.quantity,
    };
  });

  let coupon = null;
  if (couponCode) {
    coupon = await Coupon.findOne({
      code: couponCode.toUpperCase(),
      isActive: true,
      $or: [{ restaurant: restaurantId }, { restaurant: null }],
    });
    if (!coupon) throw ApiError.badRequest("Invalid or inactive coupon code");
  }

  const pricing = calculateOrderPricing(orderItems, coupon);
  if (coupon && pricing.discount === 0) {
    throw ApiError.badRequest(`Add items worth more to use ${coupon.code} (min order ₹${coupon.minOrderValue})`);
  }

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    customer: customerId,
    restaurant: restaurant.id,
    items: orderItems,
    deliveryAddress: {
      label: address.label,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      latitude: address.latitude,
      longitude: address.longitude,
    },
    ...pricing,
    coupon: coupon?.id ?? null,
    paymentMethod,
    status: "placed",
    deliveryOtp: generateDeliveryOtp(),
    statusHistory: [{ status: "placed", at: new Date() }],
  });

  if (coupon) await Coupon.findByIdAndUpdate(coupon.id, { $inc: { usageCount: 1 } });

  const restaurantOwner = await User.findOne({ restaurant: restaurant.id });
  if (restaurantOwner) {
    await Notification.create({
      recipientId: restaurantOwner.id,
      recipientRole: "restaurant",
      type: "order-update",
      title: "New order received",
      body: `Order ${order.orderNumber} — ${orderItems.length} item(s)`,
      relatedOrder: order.id,
    });
  }

  const io = getSocketServer();
  emitNewOrder(io, restaurant.id.toString(), order.toObject());

  // Never return the OTP hash-adjacent field to anyone but the customer who placed the order.
  const orderWithOtp = await Order.findById(order.id).select("+deliveryOtp");
  sendSuccess(res, 201, orderWithOtp);
});

export const getMyOrders = catchAsync(async (req, res) => {
  const orders = await Order.find({ customer: req.auth!.sub })
    .select("+deliveryOtp")
    .populate("restaurant", "name image area")
    .sort({ createdAt: -1 });
  sendSuccess(res, 200, orders);
});

export const getOrderById = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .select("+deliveryOtp")
    .populate("restaurant", "name image area")
    .populate("deliveryPartner", "name phoneNumber rating");
  if (!order) throw ApiError.notFound("Order not found");

  const { sub, role } = req.auth!;
  const isOwnerOfOrder = order.customer.toString() === sub;
  const isAssignedPartner = order.deliveryPartner?.toString() === sub;

  if (role === "customer" && !isOwnerOfOrder) throw ApiError.forbidden();
  if (role === "delivery" && !isAssignedPartner) throw ApiError.forbidden();
  if (role === "restaurant") {
    const user = await User.findById(sub);
    if (user?.restaurant?.toString() !== order.restaurant.toString()) throw ApiError.forbidden();
  }
  // admin passes through unrestricted

  // The delivery OTP is only ever meant for the customer to read and share on handoff —
  // strip it out for every other role (restaurant, delivery partner, admin) before responding.
  const payload = order.toObject();
  if (role !== "customer") delete (payload as { deliveryOtp?: string }).deliveryOtp;

  sendSuccess(res, 200, payload);
});

/** For the restaurant dashboard. */
export const listOrdersForMyRestaurant = catchAsync(async (req, res) => {
  const user = await User.findById(req.auth!.sub);
  if (!user?.restaurant) throw ApiError.notFound("No restaurant linked to this account");

  const orders = await Order.find({ restaurant: user.restaurant })
    .populate("deliveryPartner", "name phoneNumber")
    .sort({ createdAt: -1 });
  sendSuccess(res, 200, orders);
});

const RESTAURANT_ALLOWED_TRANSITIONS: Record<string, string[]> = {
  placed: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["out-for-delivery", "cancelled"],
};

/** Restaurant dashboard status updates — delivery partner transitions (pickup/delivered) live in deliveryPartner.controller.ts. */
export const updateOrderStatus = catchAsync(async (req, res) => {
  const { status: nextStatus } = req.body;

  const user = await User.findById(req.auth!.sub);
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound("Order not found");

  if (req.auth!.role === "restaurant") {
    if (user?.restaurant?.toString() !== order.restaurant.toString()) throw ApiError.forbidden();

    const allowed = RESTAURANT_ALLOWED_TRANSITIONS[order.status] ?? [];
    if (!allowed.includes(nextStatus)) {
      throw ApiError.badRequest(`Cannot move an order from "${order.status}" to "${nextStatus}"`);
    }
  }
  // admin can force any transition

  order.status = nextStatus;
  order.statusHistory.push({ status: nextStatus, at: new Date() });
  await order.save();

  emitOrderStatusUpdate(getSocketServer(), order.id, { status: nextStatus, updatedAt: new Date().toISOString() });
  sendSuccess(res, 200, order);
});

/** Admin: platform-wide order list, with an optional status filter and pagination. */
export const listAllOrders = catchAsync(async (req, res) => {
  const { status } = req.query as { status?: string };
  const filter = status ? { status } : {};
  const { page, limit, skip } = getPagination(req);

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("restaurant", "name")
      .populate("customer", "name phoneNumber")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  sendSuccess(res, 200, orders, paginatedMeta(page, limit, total));
});
