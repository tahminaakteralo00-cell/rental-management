import { Router } from "express";
import { create, details, list, remove, update } from "./property.controller.js";
import { authorize, protect } from "../../middleware/auth.middleware.js";

const router = Router();
router.get("/", list);
router.get("/:id", details);
router.post("/", protect, authorize("owner", "admin"), create);
router.patch("/:id", protect, authorize("owner", "admin"), update);
router.delete("/:id", protect, authorize("owner", "admin"), remove);

export default router;
