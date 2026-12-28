import Payment from "./payment.model.js";
import Booking from "../booking/booking.model.js";
import ApiError from "../../utils/ApiError.js";

export const createPayment = async (payload, user) => {
  const { booking: bookingId, amount, paymentMethod, paymentFor, transactionId } = payload;
  if (!bookingId || amount === undefined || Number(amount) <= 0) {
    throw new ApiError(400, "Booking and a valid payment amount are required.");
  }

  const booking = await Booking.findById(bookingId).populate("property");
  if (!booking) throw new ApiError(404, "Booking not found.");
  if (user.role !== "admin" && String(booking.tenant) !== String(user._id)) {
    throw new ApiError(403, "You can only create payment for your own booking.");
  }
  if (booking.status !== "approved") throw new ApiError(400, "Payment is available only for approved bookings.");

  return Payment.create({
    booking: booking._id,
    tenant: booking.tenant,
    property: booking.property._id,
    amount: Number(amount),
    paymentMethod,
    paymentFor,
    transactionId,
    status: "pending",
  });
};

export const listPayments = async (user) => {
  let filter = {};
  if (user.role === "tenant") filter.tenant = user._id;
  if (user.role === "owner") {
    const { default: Property } = await import("../property/property.model.js");
    const owned = await Property.find({ owner: user._id }).distinct("_id");
    filter.property = { $in: owned };
  }
  return Payment.find(filter)
    .populate("tenant", "name email")
    .populate("property", "title city")
    .populate("booking", "startDate status monthlyRent")
    .sort({ createdAt: -1 });
};

export const updatePaymentStatus = async (id, status, user) => {
  if (!["paid", "failed", "pending"].includes(status)) throw new ApiError(400, "Invalid payment status.");
  const payment = await Payment.findById(id).populate("property", "owner");
  if (!payment) throw new ApiError(404, "Payment not found.");
  const isOwner = String(payment.property?.owner) === String(user._id);
  if (user.role !== "admin" && !isOwner) {
    throw new ApiError(403, "Only admin or the property owner can update payment status.");
  }
  payment.status = status;
  payment.paidAt = status === "paid" ? new Date() : undefined;
  await payment.save();
  return payment;
};
