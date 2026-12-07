import { Router } from "express";
import * as addressController from "@/controllers/address.controller";
import { requireAuth } from "@/middleware/auth";
import { requireRole } from "@/middleware/role";
import { validate } from "@/middleware/validate";
import { idParamSchema } from "@/validators/restaurant.validator";
import { createAddressSchema, updateAddressSchema } from "@/validators/common.validator";

const router = Router();

router.use(requireAuth, requireRole("customer"));

router.get("/", addressController.listMyAddresses);
router.post("/", validate({ body: createAddressSchema }), addressController.createAddress);
router.patch("/:id", validate({ params: idParamSchema, body: updateAddressSchema }), addressController.updateAddress);
router.delete("/:id", validate({ params: idParamSchema }), addressController.deleteAddress);

export default router;
