import api from './api';
export const getProperties = async (params = {}) => (await api.get('/properties', { params })).data;
export const getProperty = async (id) => (await api.get(`/properties/${id}`)).data;
export const getMyProperties = async () => (await api.get('/properties/mine')).data;
export const getAdminProperties = async (params = {}) => (await api.get('/properties/admin/all', { params })).data;
export const createProperty = async (payload) => (await api.post('/properties', payload)).data;
export const updateProperty = async (id, payload) => (await api.patch(`/properties/${id}`, payload)).data;
export const deleteProperty = async (id) => (await api.delete(`/properties/${id}`)).data;
export const updatePropertyApproval = async (id, approvalStatus, rejectionReason = '') =>
  (await api.patch(`/properties/${id}/approval`, { approvalStatus, rejectionReason })).data;
