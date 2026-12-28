import mongoose from "mongoose";
const rentalRequestSchema = new mongoose.Schema({
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  moveInDate: { type: Date, required: true },
  durationMonths: { type: Number, min: 1, max: 120, default: 12 },
  occupants: { type: Number, min: 1, max: 50, default: 1 },
  message: { type: String, maxlength: 1000, default: "" },
  ownerResponse: { type: String, maxlength: 1000, default: "" },
  status: { type: String, enum: ["pending","approved","rejected","cancelled"], default: "pending" },
}, { timestamps: true });
rentalRequestSchema.index({ property: 1, status: 1 });
export default mongoose.model("RentalRequest", rentalRequestSchema);
