import apiClient from '../../services/apiClient';

export async function getOwnerDashboard(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const response = await apiClient.get('/analytics/owner-dashboard', { params: cleanParams });
  return response.data;
}

export async function getManagerDashboard(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const response = await apiClient.get('/analytics/manager-dashboard', { params: cleanParams });
  return response.data;
}
