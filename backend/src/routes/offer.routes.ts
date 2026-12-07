import { Router } from "express";
import * as offerController from "@/controllers/offer.controller";
import { requireAuth } from "@/middleware/auth";
import { requireRole } from "@/middleware/role";
import { validate } from "@/middleware/validate";
import { createOfferSchema } from "@/validators/common.validator";
import { idParamSchema } from "@/validators/restaurant.validator";

const router = Router();

router.get("/restaurant/:restaurantId", offerController.listOffersForRestaurant);

router.use(requireAuth, requireRole("restaurant"));
router.get("/mine", offerController.listMyOffers);
router.post("/", validate({ body: createOfferSchema }), offerController.createOffer);
router.patch("/:id/toggle", validate({ params: idParamSchema }), offerController.toggleOffer);
router.delete("/:id", validate({ params: idParamSchema }), offerController.deleteOffer);

export default router;
