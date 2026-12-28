import api from './api';
export const createVisitRequest = async (payload) => (await api.post('/visit-requests', payload)).data;
export const getVisitRequests = async () => (await api.get('/visit-requests')).data;
export const updateVisitRequestStatus = async (id, status, ownerResponse = '') =>
  (await api.patch(`/visit-requests/${id}/status`, { status, ownerResponse })).data;
