import User from "@/models/User";
import DeliveryPartner from "@/models/DeliveryPartner";
import Restaurant from "@/models/Restaurant";
import Order from "@/models/Order";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";
import { getPagination, paginatedMeta } from "@/utils/pagination";

export const getDashboardStats = catchAsync(async (_req, res) => {
  const [totalOrders, totalUsers, totalRestaurants, totalPartners, revenueAgg] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Restaurant.countDocuments(),
    DeliveryPartner.countDocuments(),
    Order.aggregate([{ $group: { _id: null, total: { $sum: "$total" } } }]),
  ]);

  sendSuccess(res, 200, {
    totalOrders,
    totalUsers,
    totalRestaurants,
    totalPartners,
    grossRevenue: revenueAgg[0]?.total ?? 0,
  });
});

export const listUsers = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPagination(req);
  const filter = { role: "customer" };

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  sendSuccess(res, 200, users, paginatedMeta(page, limit, total));
});

export const toggleUserBlock = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound("User not found");

  user.isBlocked = !user.isBlocked;
  await user.save();
  sendSuccess(res, 200, user);
});

export const listDeliveryPartners = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPagination(req);

  const [partners, total] = await Promise.all([
    DeliveryPartner.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    DeliveryPartner.countDocuments(),
  ]);

  sendSuccess(res, 200, partners, paginatedMeta(page, limit, total));
});

export const toggleDeliveryPartnerBlock = catchAsync(async (req, res) => {
  const partner = await DeliveryPartner.findById(req.params.id);
  if (!partner) throw ApiError.notFound("Delivery partner not found");

  partner.isBlocked = !partner.isBlocked;
  await partner.save();
  sendSuccess(res, 200, partner);
});

/** Per-restaurant revenue and commission report. */
export const getRevenueReport = catchAsync(async (_req, res) => {
  const report = await Order.aggregate([
    { $match: { status: { $ne: "cancelled" } } },
    { $group: { _id: "$restaurant", orderCount: { $sum: 1 }, revenue: { $sum: "$subtotal" } } },
    { $lookup: { from: "restaurants", localField: "_id", foreignField: "_id", as: "restaurant" } },
    { $unwind: "$restaurant" },
    {
      $project: {
        _id: 0,
        restaurantId: "$_id",
        name: "$restaurant.name",
        orderCount: 1,
        revenue: 1,
        commissionRate: "$restaurant.commissionRate",
        commissionEarned: { $round: [{ $multiply: ["$revenue", { $divide: ["$restaurant.commissionRate", 100] }] }, 0] },
      },
    },
    { $sort: { revenue: -1 } },
  ]);

  sendSuccess(res, 200, report);
});

export const getOrderStatusBreakdown = catchAsync(async (_req, res) => {
  const breakdown = await Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
  sendSuccess(res, 200, breakdown);
});
