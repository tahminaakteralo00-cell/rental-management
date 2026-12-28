import RentalRequest from "./rentalRequest.model.js";
import Property from "../property/property.model.js";
import ApiError from "../../utils/ApiError.js";

export const createRentalRequest = async (payload, tenant) => {
  const { property: propertyId, moveInDate, durationMonths, occupants, message } = payload;
  if (!propertyId || !moveInDate) throw new ApiError(400, "Property and move-in date are required.");
  const property = await Property.findById(propertyId);
  if (!property || property.approvalStatus !== "approved") throw new ApiError(404, "Property not found.");
  if (property.availability !== "available") throw new ApiError(400, "This property is not available.");
  if (String(property.owner) === String(tenant._id)) throw new ApiError(400, "You cannot send a rental request for your own property.");
  const date = new Date(moveInDate);
  if (Number.isNaN(date.getTime()) || date < new Date(new Date().setHours(0,0,0,0))) {
    throw new ApiError(400, "Please provide a valid current or future move-in date.");
  }
  const existing = await RentalRequest.findOne({ tenant: tenant._id, property: propertyId, status: "pending" });
  if (existing) throw new ApiError(409, "You already have a pending rental request for this property.");
  return RentalRequest.create({ tenant: tenant._id, property: propertyId, owner: property.owner,
    moveInDate: date, durationMonths: Number(durationMonths) || 12, occupants: Number(occupants) || 1, message });
};

export const listRentalRequests = (user) => {
  const filter = user.role === "admin" ? {} : user.role === "owner" ? { owner: user._id } : { tenant: user._id };
  return RentalRequest.find(filter)
    .populate("tenant", "name email phone").populate("owner", "name email phone")
    .populate("property", "title city address rentAmount availability").sort({ createdAt: -1 });
};

export const updateRentalRequestStatus = async (id, { status, ownerResponse }, user) => {
  if (!["approved","rejected","cancelled"].includes(status)) throw new ApiError(400, "Invalid rental request status.");
  const request = await RentalRequest.findById(id);
  if (!request) throw new ApiError(404, "Rental request not found.");
  const isAdmin = user.role === "admin";
  const isOwner = String(request.owner) === String(user._id);
  const isTenant = String(request.tenant) === String(user._id);
  if (["approved","rejected"].includes(status) && !(isAdmin || isOwner)) {
    throw new ApiError(403, "Only the property owner or admin can approve/reject a rental request.");
  }
  if (status === "cancelled" && !(isAdmin || isTenant)) throw new ApiError(403, "You cannot cancel this rental request.");
  if (request.status !== "pending") throw new ApiError(400, "Only pending rental requests can be updated.");
  request.status = status;
  if (ownerResponse !== undefined) request.ownerResponse = ownerResponse;
  await request.save();
  return request.populate([
    { path: "tenant", select: "name email phone" },
    { path: "property", select: "title city address rentAmount" },
  ]);
};
