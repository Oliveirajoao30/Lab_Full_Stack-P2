import api from './api';

export const getCarros = () => api.get('/carros');
export const getCarro = (id) => api.get(`/carros/${id}`);
export const createCarro = (data) => api.post('/carros', data);
export const updateCarro = (id, data) => api.put(`/carros/${id}`, data);
export const deleteCarro = (id) => api.delete(`/carros/${id}`);
