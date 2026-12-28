import asyncHandler from "../../utils/asyncHandler.js";
import * as service from "./booking.service.js";

export const create = asyncHandler(async (req, res) => {
  const booking = await service.createBooking(req.body, req.user._id);
  res.status(201).json({ success: true, message: "Booking request submitted.", data: { booking } });
});

export const list = asyncHandler(async (req, res) => {
  const bookings = await service.listBookings(req.user);
  res.json({ success: true, results: bookings.length, data: { bookings } });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const booking = await service.updateBookingStatus(req.params.id, req.body.status, req.user);
  res.json({ success: true, message: "Booking status updated.", data: { booking } });
});
