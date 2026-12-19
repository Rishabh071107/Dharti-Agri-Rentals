import apiClient from './apiClient';

export async function getFields(params = {}) {
  const response = await apiClient.get('/fields', { params });
  return response.data;
}

export async function getFieldById(id) {
  const response = await apiClient.get(`/fields/${id}`);
  return response.data;
}

export async function createField(payload) {
  const response = await apiClient.post('/fields', payload);
  return response.data;
}

export async function updateField(id, payload) {
  const response = await apiClient.patch(`/fields/${id}`, payload);
  return response.data;
}

export async function updateFieldStatus(id, isActive) {
  const response = await apiClient.patch(`/fields/${id}/status`, { isActive });
  return response.data;
}

export async function getFarmerFields(farmerId) {
  const response = await apiClient.get(`/farmers/${farmerId}/fields`);
  return response.data;
}
