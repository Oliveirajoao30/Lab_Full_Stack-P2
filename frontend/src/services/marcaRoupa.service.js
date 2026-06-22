import api from './api';

export const getMarcas = () => api.get('/marcasRoupa');
export const getMarca = (id) => api.get(`/marcasRoupa/${id}`);
export const createMarca = (data) => api.post('/marcasRoupa', data);
export const updateMarca = (id, data) => api.put(`/marcasRoupa/${id}`, data);
export const deleteMarca = (id) => api.delete(`/marcasRoupa/${id}`);
