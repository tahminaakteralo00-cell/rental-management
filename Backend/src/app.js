import express from "express";
import cors from "cors";
import helmet from "helmet";
import { apiRateLimiter } from "./middleware/rateLimit.middleware.js";
import { globalErrorHandler, notFound } from "./middleware/error.middleware.js";

import authRoutes from "./modules/auth/auth.routes.js";
import userRoutes from "./modules/user/user.routes.js";
import propertyRoutes from "./modules/property/property.routes.js";
import bookingRoutes from "./modules/booking/booking.routes.js";
import paymentRoutes from "./modules/payment/payment.routes.js";
import rentalRequestRoutes from "./modules/rentalRequest/rentalRequest.routes.js";
import visitRequestRoutes from "./modules/visitRequest/visitRequest.routes.js";

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((url) => url.trim())
    : "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(apiRateLimiter);

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "Rental Management API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/rental-requests", rentalRequestRoutes);
app.use("/api/visit-requests", visitRequestRoutes);

app.use(notFound);
app.use(globalErrorHandler);

export default app;
