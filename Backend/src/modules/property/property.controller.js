import asyncHandler from "../../utils/asyncHandler.js";
import * as service from "./property.service.js";

export const create = asyncHandler(async (req, res) => {
  const property = await service.createProperty(req.body, req.user);
  res.status(201).json({ success: true,
    message: property.approvalStatus === "approved" ? "Property created and published." : "Property submitted. It will be visible after admin approval.",
    data: { property } });
});
export const list = asyncHandler(async (req, res) => {
  const properties = await service.listProperties(req.query);
  res.json({ success: true, results: properties.length, data: { properties } });
});
export const listMine = asyncHandler(async (req, res) => {
  const properties = await service.listMyProperties(req.user);
  res.json({ success: true, results: properties.length, data: { properties } });
});
export const listAdmin = asyncHandler(async (req, res) => {
  const properties = await service.listAllPropertiesForAdmin(req.query);
  res.json({ success: true, results: properties.length, data: { properties } });
});
export const details = asyncHandler(async (req, res) => {
  const property = await service.getProperty(req.params.id, req.user);
  res.json({ success: true, data: { property } });
});
export const update = asyncHandler(async (req, res) => {
  const property = await service.updateProperty(req.params.id, req.body, req.user);
  res.json({ success: true, message: "Property updated.", data: { property } });
});
export const updateApproval = asyncHandler(async (req, res) => {
  const property = await service.updatePropertyApproval(req.params.id, req.body, req.user);
  res.json({ success: true, message: `Property ${property.approvalStatus}.`, data: { property } });
});
export const remove = asyncHandler(async (req, res) => {
  await service.deleteProperty(req.params.id, req.user);
  res.json({ success: true, message: "Property deleted." });
});
