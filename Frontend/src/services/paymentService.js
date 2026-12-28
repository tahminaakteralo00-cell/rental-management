import api from './api';

export const createPaymentRecord = async (payload) => (await api.post('/payments', payload)).data;
export const getPayments = async () => (await api.get('/payments')).data;
