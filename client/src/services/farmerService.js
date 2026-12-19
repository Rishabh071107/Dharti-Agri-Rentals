import apiClient from './apiClient';

export async function getFarmers(params = {}) {
  const response = await apiClient.get('/farmers', { params });
  return response.data;
}

export async function getMyFarmerProfile() {
  const response = await apiClient.get('/farmers/me');
  return response.data;
}

export async function getFarmerById(id) {
  const response = await apiClient.get(`/farmers/${id}`);
  return response.data;
}

export async function createFarmer(payload) {
  const response = await apiClient.post('/farmers', payload);
  return response.data;
}

export async function updateFarmer(id, payload) {
  const response = await apiClient.patch(`/farmers/${id}`, payload);
  return response.data;
}

export async function updateFarmerStatus(id, isActive) {
  const response = await apiClient.patch(`/farmers/${id}/status`, { isActive });
  return response.data;
}

export async function getFarmerBookings(id) {
  const response = await apiClient.get(`/farmers/${id}/bookings`);
  return response.data;
}
