import User from "./user.model.js";
import ApiError from "../../utils/ApiError.js";

export const getUsers = async () =>
  User.find().select("-password").sort({ createdAt: -1 });

export const getUserById = async (id) => {
  const user = await User.findById(id).select("-password");
  if (!user) throw new ApiError(404, "User not found.");
  return user;
};

export const updateMyProfile = async (id, payload) => {
  const allowed = {};
  for (const key of ["name", "phone"]) {
    if (payload[key] !== undefined) allowed[key] = payload[key];
  }
  const user = await User.findByIdAndUpdate(id, allowed, {
    new: true, runValidators: true,
  }).select("-password");
  if (!user) throw new ApiError(404, "User not found.");
  return user;
};

export const updateUserByAdmin = async (id, payload, admin) => {
  const allowed = {};
  if (payload.role !== undefined) {
    if (!["tenant", "owner", "admin"].includes(payload.role)) throw new ApiError(400, "Invalid role.");
    allowed.role = payload.role;
  }
  if (payload.isActive !== undefined) allowed.isActive = Boolean(payload.isActive);
  if (String(id) === String(admin._id) && (allowed.role && allowed.role !== "admin" || allowed.isActive === false)) {
    throw new ApiError(400, "You cannot demote or deactivate your own admin account.");
  }
  const user = await User.findByIdAndUpdate(id, allowed, { new: true, runValidators: true }).select("-password");
  if (!user) throw new ApiError(404, "User not found.");
  return user;
};
