import apiClient from '../../services/apiClient';

export async function getPayments(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const response = await apiClient.get('/payments', { params: cleanParams });
  return response.data;
}

export async function getPaymentSummary() {
  const response = await apiClient.get('/payments/summary');
  return response.data;
}

export async function getOutstandingInvoices(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const response = await apiClient.get('/payments/outstanding', { params: cleanParams });
  return response.data;
}

export async function getPaymentById(id) {
  const response = await apiClient.get(`/payments/${id}`);
  return response.data;
}

export async function getPaymentsByInvoice(invoiceId) {
  const response = await apiClient.get(`/payments/invoice/${invoiceId}`);
  return response.data;
}

export async function recordPayment(payload) {
  const response = await apiClient.post('/payments', payload);
  return response.data;
}
