import api from './api';
export const getUsers = async () => (await api.get('/users')).data;
export const updateUserByAdmin = async (id, payload) => (await api.patch(`/users/${id}`, payload)).data;
export const updateMyProfile = async (payload) => (await api.patch('/users/me', payload)).data;
