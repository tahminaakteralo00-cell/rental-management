import { Router } from "express";
import { getUser, listUsers, updateProfile, updateUser } from "./user.controller.js";
import { authorize, protect } from "../../middleware/auth.middleware.js";

const router = Router();
router.use(protect);
router.get("/me", (req, res) => res.json({ success: true, data: { user: req.user } }));
router.patch("/me", updateProfile);
router.get("/", authorize("admin"), listUsers);
router.get("/:id", authorize("admin"), getUser);
router.patch("/:id", authorize("admin"), updateUser);

export default router;
