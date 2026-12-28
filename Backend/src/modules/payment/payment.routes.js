import { Router } from "express";
import { create, list, updateStatus } from "./payment.controller.js";
import { authorize, protect } from "../../middleware/auth.middleware.js";

const router = Router();
router.use(protect);
router.get("/", list);
router.post("/", authorize("tenant", "admin"), create);
router.patch("/:id/status", updateStatus);

export default router;
