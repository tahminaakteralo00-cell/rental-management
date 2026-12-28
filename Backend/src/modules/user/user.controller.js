import asyncHandler from "../../utils/asyncHandler.js";
import { getUserById, getUsers, updateMyProfile, updateUserByAdmin } from "./user.service.js";

export const listUsers = asyncHandler(async (req, res) => {
  const users = await getUsers();
  res.json({ success: true, results: users.length, data: { users } });
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await getUserById(req.params.id);
  res.json({ success: true, data: { user } });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await updateMyProfile(req.user._id, req.body);
  res.json({ success: true, message: "Profile updated.", data: { user } });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await updateUserByAdmin(req.params.id, req.body, req.user);
  res.json({ success: true, message: "User updated.", data: { user } });
});
