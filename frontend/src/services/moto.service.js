import api from './api';

export const getMotos = () => api.get('/motos');
export const getMoto = (id) => api.get(`/motos/${id}`);
export const createMoto = (data) => api.post('/motos', data);
export const updateMoto = (id, data) => api.put(`/motos/${id}`, data);
export const deleteMoto = (id) => api.delete(`/motos/${id}`);
