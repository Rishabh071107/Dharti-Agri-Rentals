import apiClient from '../../services/apiClient';

export async function getFuelRecords(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const response = await apiClient.get('/fuel', { params: cleanParams });
  return response.data;
}

export async function getFuelSummary(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const response = await apiClient.get('/fuel/summary', { params: cleanParams });
  return response.data;
}

export async function getMachineryFuelHistory(machineryId) {
  const response = await apiClient.get(`/fuel/machinery/${encodeURIComponent(machineryId)}`);
  return response.data;
}

export async function createFuelRecord(payload) {
  const response = await apiClient.post('/fuel', payload);
  return response.data;
}
