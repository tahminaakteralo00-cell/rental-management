import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
    tenant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
    amount: { type: Number, required: true, min: 0 },
    paymentFor: { type: String, enum: ["rent", "security_deposit", "other"], default: "rent" },
    paymentMethod: { type: String, enum: ["cash", "bank", "mobile_banking", "other"], default: "cash" },
    transactionId: { type: String, trim: true, default: "" },
    status: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

const Payment = mongoose.model("Payment", paymentSchema);
export default Payment;
