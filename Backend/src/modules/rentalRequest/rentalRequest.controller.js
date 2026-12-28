import asyncHandler from "../../utils/asyncHandler.js";
import * as service from "./rentalRequest.service.js";
export const create = asyncHandler(async (req, res) => {
  const request = await service.createRentalRequest(req.body, req.user);
  res.status(201).json({ success: true, message: "Rental request submitted.", data: { request } });
});
export const list = asyncHandler(async (req, res) => {
  const requests = await service.listRentalRequests(req.user);
  res.json({ success: true, results: requests.length, data: { requests } });
});
export const updateStatus = asyncHandler(async (req, res) => {
  const request = await service.updateRentalRequestStatus(req.params.id, req.body, req.user);
  res.json({ success: true, message: "Rental request status updated.", data: { request } });
});
