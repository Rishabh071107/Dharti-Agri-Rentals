import apiClient from './apiClient';

export async function getMachineryCategories() {
  const response = await apiClient.get('/machinery/categories');
  return response.data;
}

export async function createMachineryCategory(payload) {
  const response = await apiClient.post('/machinery/categories', payload);
  return response.data;
}

export async function getMachineryList(params = {}) {
  const response = await apiClient.get('/machinery', { params });
  return response.data;
}

export async function getAvailableMachinery(categoryId) {
  const response = await apiClient.get('/machinery/available', {
    params: categoryId ? { categoryId } : {},
  });
  return response.data;
}

export async function getMachineryById(id) {
  const response = await apiClient.get(`/machinery/${id}`);
  return response.data;
}

export async function createMachinery(payload) {
  const response = await apiClient.post('/machinery', payload);
  return response.data;
}

export async function updateMachinery(id, payload) {
  const response = await apiClient.patch(`/machinery/${id}`, payload);
  return response.data;
}

export async function updateMachineryStatus(id, status) {
  const response = await apiClient.patch(`/machinery/${id}/status`, { status });
  return response.data;
}

export async function deleteMachinery(id) {
  const response = await apiClient.delete(`/machinery/${id}`);
  return response.data;
}
