import apiClient from '../../services/apiClient';

export async function getMaintenanceRecords(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const response = await apiClient.get('/maintenance', { params: cleanParams });
  return response.data;
}

export async function getMaintenanceSummary() {
  const response = await apiClient.get('/maintenance/summary');
  return response.data;
}

export async function getUpcomingMaintenance() {
  const response = await apiClient.get('/maintenance/upcoming');
  return response.data;
}

export async function getMaintenanceById(id) {
  const response = await apiClient.get(`/maintenance/${id}`);
  return response.data;
}

export async function getMachineryMaintenanceHistory(machineryId) {
  const response = await apiClient.get(`/maintenance/machinery/${encodeURIComponent(machineryId)}`);
  return response.data;
}

export async function createMaintenanceRecord(payload) {
  const response = await apiClient.post('/maintenance', payload);
  return response.data;
}

export async function updateMaintenanceRecord(id, payload) {
  const response = await apiClient.patch(`/maintenance/${id}`, payload);
  return response.data;
}

export async function completeMaintenanceRecord(id, payload) {
  const response = await apiClient.patch(`/maintenance/${id}/complete`, payload);
  return response.data;
}

export async function getMechanics() {
  const response = await apiClient.get('/maintenance/mechanics');
  return response.data;
}
