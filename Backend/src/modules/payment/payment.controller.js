import asyncHandler from "../../utils/asyncHandler.js";
import * as service from "./payment.service.js";

export const create = asyncHandler(async (req, res) => {
  const payment = await service.createPayment(req.body, req.user);
  res.status(201).json({ success: true, message: "Payment record created as pending.", data: { payment } });
});

export const list = asyncHandler(async (req, res) => {
  const payments = await service.listPayments(req.user);
  res.json({ success: true, results: payments.length, data: { payments } });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const payment = await service.updatePaymentStatus(req.params.id, req.body.status, req.user);
  res.json({ success: true, message: "Payment status updated.", data: { payment } });
});
