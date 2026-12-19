import apiClient from './apiClient';

export async function loginRequest(credentials) {
  const response = await apiClient.post('/auth/login', credentials);
  return response.data;
}

export async function registerRequest(payload) {
  const response = await apiClient.post('/auth/register', payload);
  return response.data;
}

export async function getMeRequest() {
  const response = await apiClient.get('/auth/me');
  return response.data;
}

export async function logoutRequest() {
  const response = await apiClient.post('/auth/logout');
  return response.data;
}
