import apiClient from './apiClient';

export async function getJobs(params = {}) {
  const response = await apiClient.get('/jobs', { params });
  return response.data;
}

export async function getJobById(id) {
  const response = await apiClient.get(`/jobs/${id}`);
  return response.data;
}

export async function createJobFromBooking(payload) {
  const response = await apiClient.post('/jobs', payload);
  return response.data;
}

export async function reassignJob(id, payload) {
  const response = await apiClient.patch(`/jobs/${id}/assignment`, payload);
  return response.data;
}
