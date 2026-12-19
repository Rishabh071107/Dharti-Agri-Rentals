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

export async function startJob(id, payload) {
  const response = await apiClient.post(`/jobs/${id}/start`, payload);
  return response.data;
}

export async function completeJob(id, payload) {
  const response = await apiClient.post(`/jobs/${id}/complete`, payload);
  return response.data;
}

export async function uploadJobEvidence(id, { file, evidenceType, notes }) {
  const formData = new FormData();
  formData.append('file', file);
  if (evidenceType) formData.append('evidenceType', evidenceType);
  if (notes) formData.append('notes', notes);

  const response = await apiClient.post(`/jobs/${id}/evidence`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function verifyJob(id, payload) {
  const response = await apiClient.post(`/jobs/${id}/verify`, payload);
  return response.data;
}
