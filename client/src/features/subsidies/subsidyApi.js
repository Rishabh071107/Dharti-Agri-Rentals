import apiClient from '../../services/apiClient';

export async function getSubsidies(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const response = await apiClient.get('/subsidies', { params: cleanParams });
  return response.data;
}

export async function getSubsidySummary() {
  const response = await apiClient.get('/subsidies/summary');
  return response.data;
}

export async function getSubsidyById(id) {
  const response = await apiClient.get(`/subsidies/${id}`);
  return response.data;
}

export async function createSubsidy(payload) {
  const response = await apiClient.post('/subsidies', payload);
  return response.data;
}

export async function updateSubsidyStatus(id, payload) {
  const response = await apiClient.patch(`/subsidies/${id}/status`, payload);
  return response.data;
}

export async function addSubsidyDocument(id, payload) {
  const response = await apiClient.post(`/subsidies/${id}/documents`, payload);
  return response.data;
}

export async function openSubsidyDocument(subsidyId, docId) {
  const response = await apiClient.get(`/subsidies/${subsidyId}/documents/${docId}`, {
    responseType: 'blob',
  });
  const blobUrl = URL.createObjectURL(response.data);
  window.open(blobUrl, '_blank', 'noopener,noreferrer');
}
