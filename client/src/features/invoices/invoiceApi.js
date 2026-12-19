import apiClient from '../../services/apiClient';

export async function getInvoices(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const response = await apiClient.get('/invoices', { params: cleanParams });
  return response.data;
}

export async function getInvoiceSummary() {
  const response = await apiClient.get('/invoices/summary');
  return response.data;
}

export async function getInvoiceFarmers() {
  const response = await apiClient.get('/invoices/farmers');
  return response.data;
}

export async function getInvoiceMachinery() {
  const response = await apiClient.get('/invoices/machinery');
  return response.data;
}

export async function getInvoiceById(id) {
  const response = await apiClient.get(`/invoices/${id}`);
  return response.data;
}

export async function getInvoiceItems(id) {
  const response = await apiClient.get(`/invoices/${id}/items`);
  return response.data;
}

export async function generateInvoice(jobId, payload) {
  const response = await apiClient.post(`/invoices/generate/${encodeURIComponent(jobId)}`, payload);
  return response.data;
}

export async function updateInvoiceStatus(id, payload) {
  const response = await apiClient.patch(`/invoices/${id}/status`, payload);
  return response.data;
}

export async function updateInvoice(id, payload) {
  const response = await apiClient.patch(`/invoices/${id}`, payload);
  return response.data;
}

export async function deleteInvoice(id) {
  const response = await apiClient.delete(`/invoices/${id}`);
  return response.data;
}
