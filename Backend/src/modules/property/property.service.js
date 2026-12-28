import Property from "./property.model.js";
import ApiError from "../../utils/ApiError.js";

export const createProperty = (payload, ownerId) =>
  Property.create({ ...payload, owner: ownerId });

export const listProperties = async (query) => {
  const filter = {};
  if (query.city) filter.city = new RegExp(query.city, "i");
  if (query.propertyType) filter.propertyType = query.propertyType;
  if (query.availability) filter.availability = query.availability;
  if (query.minRent || query.maxRent) {
    filter.rentAmount = {};
    if (query.minRent) filter.rentAmount.$gte = Number(query.minRent);
    if (query.maxRent) filter.rentAmount.$lte = Number(query.maxRent);
  }
  return Property.find(filter).populate("owner", "name email phone").sort({ createdAt: -1 });
};

export const getProperty = async (id) => {
  const property = await Property.findById(id).populate("owner", "name email phone");
  if (!property) throw new ApiError(404, "Property not found.");
  return property;
};

export const updateProperty = async (id, payload, user) => {
  const property = await Property.findById(id);
  if (!property) throw new ApiError(404, "Property not found.");
  if (user.role !== "admin" && String(property.owner) !== String(user._id)) {
    throw new ApiError(403, "You can only update your own property.");
  }
  const updated = await Property.findByIdAndUpdate(id, payload, {
    new: true, runValidators: true,
  }).populate("owner", "name email phone");
  return updated;
};

export const deleteProperty = async (id, user) => {
  const property = await Property.findById(id);
  if (!property) throw new ApiError(404, "Property not found.");
  if (user.role !== "admin" && String(property.owner) !== String(user._id)) {
    throw new ApiError(403, "You can only delete your own property.");
  }
  await property.deleteOne();
};
