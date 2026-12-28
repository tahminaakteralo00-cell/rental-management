import api from './api';

export const createBooking = async (payload) => (await api.post('/bookings', payload)).data;
export const getBookings = async () => (await api.get('/bookings')).data;
export const updateBooking = async (id, payload) => (await api.patch(`/bookings/${id}`, payload)).data;
