import apiClient from './apiClient';

export async function getSchedule(params = {}) {
  const response = await apiClient.get('/scheduling', { params });
  return response.data;
}

export async function getAvailableOperators() {
  const response = await apiClient.get('/scheduling/operators');
  return response.data;
}

export async function getSchedulingRecommendations(params) {
  const response = await apiClient.get('/scheduling/recommendations', { params });
  return response.data;
}

export async function confirmAllocation(payload) {
  const response = await apiClient.post('/scheduling/allocate', payload);
  return response.data;
}
