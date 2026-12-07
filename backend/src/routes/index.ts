import { Router } from "express";
import authRoutes from "@/routes/auth.routes";
import userRoutes from "@/routes/user.routes";
import addressRoutes from "@/routes/address.routes";
import restaurantRoutes from "@/routes/restaurant.routes";
import categoryRoutes from "@/routes/category.routes";
import foodRoutes from "@/routes/food.routes";
import orderRoutes from "@/routes/order.routes";
import deliveryPartnerRoutes from "@/routes/deliveryPartner.routes";
import couponRoutes from "@/routes/coupon.routes";
import offerRoutes from "@/routes/offer.routes";
import reviewRoutes from "@/routes/review.routes";
import notificationRoutes from "@/routes/notification.routes";
import paymentRoutes from "@/routes/payment.routes";
import adminRoutes from "@/routes/admin.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/addresses", addressRoutes);
router.use("/restaurants", restaurantRoutes);
router.use("/categories", categoryRoutes);
router.use("/foods", foodRoutes);
router.use("/orders", orderRoutes);
router.use("/delivery-partners", deliveryPartnerRoutes);
router.use("/coupons", couponRoutes);
router.use("/offers", offerRoutes);
router.use("/reviews", reviewRoutes);
router.use("/notifications", notificationRoutes);
router.use("/payments", paymentRoutes);
router.use("/admin", adminRoutes);

export default router;
