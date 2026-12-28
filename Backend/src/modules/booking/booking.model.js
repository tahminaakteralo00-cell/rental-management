import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    tenant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    monthlyRent: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["pending", "approved", "rejected", "cancelled", "completed"], default: "pending" },
    note: { type: String, maxlength: 1000, default: "" },
  },
  { timestamps: true }
);

bookingSchema.index({ property: 1, status: 1 });
const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;
