import Booking from "./booking.model.js";
import Property from "../property/property.model.js";
import ApiError from "../../utils/ApiError.js";

export const createBooking = async (payload, tenantId) => {
  const { property: propertyId, startDate, endDate, note } = payload;
  if (!propertyId || !startDate) throw new ApiError(400, "Property and start date are required.");

  const property = await Property.findById(propertyId);
  if (!property) throw new ApiError(404, "Property not found.");
  if (property.approvalStatus !== "approved") throw new ApiError(404, "Property not found.");
  if (property.availability !== "available") throw new ApiError(400, "This property is not available.");
  if (String(property.owner) === String(tenantId)) throw new ApiError(400, "You cannot book your own property.");

  const start = new Date(startDate);
  if (Number.isNaN(start.getTime()) || start < new Date(new Date().setHours(0, 0, 0, 0))) {
    throw new ApiError(400, "Please provide a valid current or future start date.");
  }
  if (endDate && new Date(endDate) <= start) throw new ApiError(400, "End date must be after start date.");

  const existing = await Booking.findOne({
    property: propertyId,
    status: { $in: ["pending", "approved"] },
  });
  if (existing) throw new ApiError(409, "This property already has an active booking request.");

  return Booking.create({
    tenant: tenantId,
    property: propertyId,
    startDate: start,
    endDate: endDate ? new Date(endDate) : undefined,
    monthlyRent: property.rentAmount,
    note,
  });
};

export const listBookings = async (user) => {
  let filter = {};
  if (user.role === "tenant") filter.tenant = user._id;
  if (user.role === "owner") {
    const owned = await Property.find({ owner: user._id }).distinct("_id");
    filter.property = { $in: owned };
  }
  return Booking.find(filter)
    .populate("tenant", "name email phone")
    .populate({ path: "property", select: "title city address rentAmount owner", populate: { path: "owner", select: "name email" } })
    .sort({ createdAt: -1 });
};

export const updateBookingStatus = async (id, status, user) => {
  const allowed = ["approved", "rejected", "cancelled", "completed"];
  if (!allowed.includes(status)) throw new ApiError(400, "Invalid booking status.");

  const booking = await Booking.findById(id).populate("property");
  if (!booking) throw new ApiError(404, "Booking not found.");

  const isAdmin = user.role === "admin";
  const isOwner = String(booking.property.owner) === String(user._id);
  const isTenant = String(booking.tenant) === String(user._id);

  if (["approved", "rejected"].includes(status) && !(isAdmin || isOwner)) {
    throw new ApiError(403, "Only the property owner or admin can approve/reject a booking.");
  }
  if (status === "cancelled" && !(isAdmin || isTenant || isOwner)) {
    throw new ApiError(403, "You cannot cancel this booking.");
  }
  if (status === "completed" && !isAdmin) {
    throw new ApiError(403, "Only admin can mark a booking completed.");
  }
  if (booking.status !== "pending" && status !== "cancelled" && status !== "completed") {
    throw new ApiError(400, "Only pending bookings can be approved or rejected.");
  }

  booking.status = status;
  await booking.save();

  if (status === "approved") {
    await Property.findByIdAndUpdate(booking.property._id, { availability: "rented" });
  }
  if (["rejected", "cancelled", "completed"].includes(status)) {
    await Property.findByIdAndUpdate(booking.property._id, { availability: "available" });
  }
  return booking;
};
