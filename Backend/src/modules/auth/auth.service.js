import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../user/user.model.js";
import ApiError from "../../utils/ApiError.js";

const createToken = (userId) => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be set and contain at least 32 characters.");
  }
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
};

export const registerUser = async (payload) => {
  const { name, email, password, phone, role } = payload;

  if (!name?.trim() || !email?.trim() || !password) {
    throw new ApiError(400, "Name, email and password are required.");
  }
  if (password.length < 8) throw new ApiError(400, "Password must be at least 8 characters.");
  const requestedRole = role || "tenant";
  if (!["tenant", "owner"].includes(requestedRole)) {
    throw new ApiError(403, "Public registration is only available for tenant and owner accounts. Admin accounts are created by the system administrator.");
  }

  const normalizedEmail = email.toLowerCase().trim();
  if (await User.findOne({ email: normalizedEmail })) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    phone,
    role: requestedRole,
  });

  return {
    user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    token: createToken(user._id),
  };
};

export const loginUser = async ({ email, password }) => {
  if (!email || !password) throw new ApiError(400, "Email and password are required.");

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, "Invalid email or password.");
  }
  if (!user.isActive) throw new ApiError(403, "Your account is inactive.");

  return {
    user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    token: createToken(user._id),
  };
};
