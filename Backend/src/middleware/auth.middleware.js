import jwt from "jsonwebtoken";
import User from "../modules/user/user.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const readUserFromHeader = async (header) => {
  const token = header.split(" ")[1];
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired token.");
  }
  const user = await User.findById(decoded.id).select("-password");
  if (!user || !user.isActive) throw new ApiError(401, "User account not found or inactive.");
  return user;
};

export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new ApiError(401, "Please log in to access this resource.");
  }
  req.user = await readUserFromHeader(header);
  next();
});

// Attaches req.user when a valid token is present; guests continue without one.
export const optionalProtect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    try { req.user = await readUserFromHeader(header); } catch { req.user = undefined; }
  }
  next();
});

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(403, "You do not have permission to perform this action."));
  }
  next();
};
