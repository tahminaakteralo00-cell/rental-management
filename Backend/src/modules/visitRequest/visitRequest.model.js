import mongoose from "mongoose";
const visitRequestSchema = new mongoose.Schema({
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  visitDate: { type: Date, required: true },
  visitTime: { type: String, required: true, maxlength: 20 },
  message: { type: String, maxlength: 1000, default: "" },
  ownerResponse: { type: String, maxlength: 1000, default: "" },
  status: { type: String, enum: ["pending","confirmed","rejected","cancelled","completed"], default: "pending" },
}, { timestamps: true });
visitRequestSchema.index({ property: 1, status: 1 });
export default mongoose.model("VisitRequest", visitRequestSchema);
