import asyncHandler from "../../utils/asyncHandler.js";
import * as service from "./visitRequest.service.js";
export const create = asyncHandler(async (req, res) => {
  const request = await service.createVisitRequest(req.body, req.user);
  res.status(201).json({ success: true, message: "Visit request submitted.", data: { request } });
});
export const list = asyncHandler(async (req, res) => {
  const requests = await service.listVisitRequests(req.user);
  res.json({ success: true, results: requests.length, data: { requests } });
});
export const updateStatus = asyncHandler(async (req, res) => {
  const request = await service.updateVisitRequestStatus(req.params.id, req.body, req.user);
  res.json({ success: true, message: "Visit request status updated.", data: { request } });
});
