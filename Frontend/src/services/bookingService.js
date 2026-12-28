import api from './api';
export const createBooking = async (payload) => (await api.post('/bookings', payload)).data;
export const getBookings = async () => (await api.get('/bookings')).data;
export const updateBookingStatus = async (id, status) => (await api.patch(`/bookings/${id}/status`, { status })).data;
