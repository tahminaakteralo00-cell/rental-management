import api from './api';

export const getProperties = async (params = {}) => (await api.get('/properties', { params })).data;
export const getProperty = async (id) => (await api.get(`/properties/${id}`)).data;
export const createProperty = async (payload) => (await api.post('/properties', payload)).data;
export const updateProperty = async (id, payload) => (await api.patch(`/properties/${id}`, payload)).data;
export const deleteProperty = async (id) => (await api.delete(`/properties/${id}`)).data;
