import api from './api';
export const createRentalRequest = async (payload) => (await api.post('/rental-requests', payload)).data;
export const getRentalRequests = async () => (await api.get('/rental-requests')).data;
export const updateRentalRequestStatus = async (id, status, ownerResponse = '') =>
  (await api.patch(`/rental-requests/${id}/status`, { status, ownerResponse })).data;
