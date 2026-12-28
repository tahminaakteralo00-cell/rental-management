import Property from "./property.model.js";
import Booking from "../booking/booking.model.js";
import Payment from "../payment/payment.model.js";
import RentalRequest from "../rentalRequest/rentalRequest.model.js";
import VisitRequest from "../visitRequest/visitRequest.model.js";
import ApiError from "../../utils/ApiError.js";

const EDITABLE_FIELDS = ["title","description","propertyType","address","city","area","bedrooms","bathrooms","rentAmount","securityDeposit","amenities","images","availability"];

const pickEditable = (payload = {}) => {
  const data = {};
  for (const field of EDITABLE_FIELDS) if (payload[field] !== undefined) data[field] = payload[field];
  if (typeof data.amenities === "string") data.amenities = data.amenities.split(",").map((i) => i.trim()).filter(Boolean);
  if (typeof data.images === "string") data.images = data.images.split(",").map((i) => i.trim()).filter(Boolean);
  for (const field of ["area","bedrooms","bathrooms","rentAmount","securityDeposit"]) {
    if (data[field] !== undefined && data[field] !== "") data[field] = Number(data[field]);
  }
  return data;
};
const escapeRegex = (v) => String(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createProperty = (payload, user) => Property.create({
  ...pickEditable(payload),
  owner: user._id,
  approvalStatus: user.role === "admin" ? "approved" : "pending",
  approvedBy: user.role === "admin" ? user._id : undefined,
  approvedAt: user.role === "admin" ? new Date() : undefined,
});

export const listProperties = async (query) => {
  const filter = { approvalStatus: "approved" };
  if (query.city) filter.city = new RegExp(escapeRegex(query.city), "i");
  if (query.propertyType) filter.propertyType = query.propertyType;
  if (query.availability) filter.availability = query.availability;
  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [{ title: pattern }, { city: pattern }, { address: pattern }, { description: pattern }];
  }
  if (query.minRent || query.maxRent) {
    filter.rentAmount = {};
    if (query.minRent) filter.rentAmount.$gte = Number(query.minRent);
    if (query.maxRent) filter.rentAmount.$lte = Number(query.maxRent);
  }
  return Property.find(filter).populate("owner", "name email phone").sort({ createdAt: -1 });
};

export const listMyProperties = (user) =>
  Property.find(user.role === "admin" ? {} : { owner: user._id }).populate("owner", "name email phone").sort({ createdAt: -1 });

export const listAllPropertiesForAdmin = (query) => {
  const filter = {};
  if (query.approvalStatus) filter.approvalStatus = query.approvalStatus;
  return Property.find(filter).populate("owner", "name email phone").sort({ createdAt: -1 });
};

export const getProperty = async (id, user) => {
  const property = await Property.findById(id).populate("owner", "name email phone");
  if (!property) throw new ApiError(404, "Property not found.");
  const isOwner = user && String(property.owner?._id || property.owner) === String(user._id);
  if (property.approvalStatus !== "approved" && !isOwner && user?.role !== "admin") {
    throw new ApiError(404, "Property not found.");
  }
  return property;
};

export const updateProperty = async (id, payload, user) => {
  const property = await Property.findById(id);
  if (!property) throw new ApiError(404, "Property not found.");
  if (user.role !== "admin" && String(property.owner) !== String(user._id)) {
    throw new ApiError(403, "You can only update your own property.");
  }
  const data = pickEditable(payload);
  if (user.role !== "admin") { data.approvalStatus = "pending"; data.rejectionReason = ""; }
  return Property.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate("owner", "name email phone");
};

export const updatePropertyApproval = async (id, { approvalStatus, rejectionReason }, admin) => {
  if (!["pending","approved","rejected"].includes(approvalStatus)) throw new ApiError(400, "Invalid approval status.");
  const property = await Property.findById(id);
  if (!property) throw new ApiError(404, "Property not found.");
  property.approvalStatus = approvalStatus;
  property.rejectionReason = approvalStatus === "rejected" ? (rejectionReason || "") : "";
  property.approvedBy = approvalStatus === "approved" ? admin._id : undefined;
  property.approvedAt = approvalStatus === "approved" ? new Date() : undefined;
  await property.save();
  return property.populate("owner", "name email phone");
};

export const deleteProperty = async (id, user) => {
  const property = await Property.findById(id);
  if (!property) throw new ApiError(404, "Property not found.");
  if (user.role !== "admin" && String(property.owner) !== String(user._id)) {
    throw new ApiError(403, "You can only delete your own property.");
  }
  await Promise.all([
    Booking.deleteMany({ property: id }),
    Payment.deleteMany({ property: id }),
    RentalRequest.deleteMany({ property: id }),
    VisitRequest.deleteMany({ property: id }),
  ]);
  await property.deleteOne();
};
