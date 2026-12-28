import VisitRequest from "./visitRequest.model.js";
import Property from "../property/property.model.js";
import ApiError from "../../utils/ApiError.js";

export const createVisitRequest = async (payload, tenant) => {
  const { property: propertyId, visitDate, visitTime, message } = payload;
  if (!propertyId || !visitDate || !visitTime) throw new ApiError(400, "Property, visit date and visit time are required.");
  const property = await Property.findById(propertyId);
  if (!property || property.approvalStatus !== "approved") throw new ApiError(404, "Property not found.");
  if (String(property.owner) === String(tenant._id)) throw new ApiError(400, "You cannot request a visit to your own property.");
  const date = new Date(visitDate);
  if (Number.isNaN(date.getTime()) || date < new Date(new Date().setHours(0,0,0,0))) {
    throw new ApiError(400, "Please provide a valid current or future visit date.");
  }
  const existing = await VisitRequest.findOne({ tenant: tenant._id, property: propertyId, status: { $in: ["pending","confirmed"] } });
  if (existing) throw new ApiError(409, "You already have an active visit request for this property.");
  return VisitRequest.create({ tenant: tenant._id, property: propertyId, owner: property.owner, visitDate: date, visitTime, message });
};

export const listVisitRequests = (user) => {
  const filter = user.role === "admin" ? {} : user.role === "owner" ? { owner: user._id } : { tenant: user._id };
  return VisitRequest.find(filter)
    .populate("tenant", "name email phone").populate("owner", "name email phone")
    .populate("property", "title city address rentAmount availability").sort({ createdAt: -1 });
};

export const updateVisitRequestStatus = async (id, { status, ownerResponse }, user) => {
  if (!["confirmed","rejected","cancelled","completed"].includes(status)) throw new ApiError(400, "Invalid visit request status.");
  const request = await VisitRequest.findById(id);
  if (!request) throw new ApiError(404, "Visit request not found.");
  const isAdmin = user.role === "admin";
  const isOwner = String(request.owner) === String(user._id);
  const isTenant = String(request.tenant) === String(user._id);
  if (["confirmed","rejected","completed"].includes(status) && !(isAdmin || isOwner)) {
    throw new ApiError(403, "Only the property owner or admin can update this visit request.");
  }
  if (status === "cancelled" && !(isAdmin || isTenant || isOwner)) throw new ApiError(403, "You cannot cancel this visit request.");
  if (["rejected","cancelled","completed"].includes(request.status)) throw new ApiError(400, "This visit request is already closed.");
  if (status === "completed" && request.status !== "confirmed") throw new ApiError(400, "Only a confirmed visit can be marked completed.");
  request.status = status;
  if (ownerResponse !== undefined) request.ownerResponse = ownerResponse;
  await request.save();
  return request.populate([
    { path: "tenant", select: "name email phone" },
    { path: "property", select: "title city address rentAmount" },
  ]);
};
