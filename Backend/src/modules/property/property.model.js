import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    propertyType: { type: String, enum: ["apartment", "house", "room", "commercial"], required: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    area: { type: Number, min: 0, default: 0 },
    bedrooms: { type: Number, min: 0, default: 0 },
    bathrooms: { type: Number, min: 0, default: 0 },
    rentAmount: { type: Number, required: true, min: 0 },
    securityDeposit: { type: Number, min: 0, default: 0 },
    amenities: [{ type: String, trim: true }],
    images: [{ type: String }],
    availability: { type: String, enum: ["available", "rented", "unavailable"], default: "available" },
    approvalStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    rejectionReason: { type: String, trim: true, maxlength: 500, default: "" },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedAt: { type: Date },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

propertySchema.index({ city: 1, availability: 1, rentAmount: 1 });
const Property = mongoose.model("Property", propertySchema);
export default Property;
