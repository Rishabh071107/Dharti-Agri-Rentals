import apiClient from './apiClient';

export async function getBusinessSettings() {
  const response = await apiClient.get('/settings/business');
  return response.data;
}

export async function updateBusinessSettings(payload) {
  const response = await apiClient.patch('/settings/business', payload);
  return response.data;
}

export async function uploadBusinessLogo(file) {
  const formData = new FormData();
  formData.append('logo', file);
  const response = await apiClient.post('/settings/business/logo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function getOperationalDefaults() {
  const response = await apiClient.get('/settings/defaults');
  return response.data;
}

export async function getAccountProfile() {
  const response = await apiClient.get('/settings/account');
  return response.data;
}

export async function updateAccountProfile(payload) {
  const response = await apiClient.patch('/settings/account', payload);
  return response.data;
}

export async function uploadAccountAvatar(file) {
  const formData = new FormData();
  formData.append('avatar', file);
  const response = await apiClient.post('/settings/account/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function changePassword(payload) {
  const response = await apiClient.post('/settings/account/change-password', payload);
  return response.data;
}

export async function getNotificationPreferences() {
  const response = await apiClient.get('/settings/notifications/preferences');
  return response.data;
}

export async function updateNotificationPreferences(preferences) {
  const response = await apiClient.patch('/settings/notifications/preferences', { preferences });
  return response.data;
}

export async function getUserPreferences() {
  const response = await apiClient.get('/settings/preferences');
  return response.data;
}

export async function updateUserPreferences(payload) {
  const response = await apiClient.patch('/settings/preferences', payload);
  return response.data;
}

export async function getSystemInfo() {
  const response = await apiClient.get('/settings/system-info');
  return response.data;
}
