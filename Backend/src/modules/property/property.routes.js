import { Router } from "express";
import { create, details, list, listAdmin, listMine, remove, update, updateApproval } from "./property.controller.js";
import { authorize, optionalProtect, protect } from "../../middleware/auth.middleware.js";

const router = Router();
router.get("/", list);
router.get("/mine", protect, authorize("owner", "admin"), listMine);
router.get("/admin/all", protect, authorize("admin"), listAdmin);
router.get("/:id", optionalProtect, details);
router.post("/", protect, authorize("owner", "admin"), create);
router.patch("/:id/approval", protect, authorize("admin"), updateApproval);
router.patch("/:id", protect, authorize("owner", "admin"), update);
router.delete("/:id", protect, authorize("owner", "admin"), remove);
export default router;
