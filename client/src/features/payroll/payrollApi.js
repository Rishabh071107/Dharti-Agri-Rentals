import apiClient from '../../services/apiClient';

export async function getPayrollRecords(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const response = await apiClient.get('/payroll', { params: cleanParams });
  return response.data;
}

export async function getPayrollSummary() {
  const response = await apiClient.get('/payroll/summary');
  return response.data;
}

export async function getPayrollById(id) {
  const response = await apiClient.get(`/payroll/${id}`);
  return response.data;
}

export async function getOperators() {
  const response = await apiClient.get('/payroll/operators');
  return response.data;
}

export async function getEligibleJobsForPayroll() {
  const response = await apiClient.get('/payroll/eligible-jobs');
  return response.data;
}

export async function updateOperatorWage(operatorId, hourlyWage) {
  const response = await apiClient.patch(`/payroll/operators/${operatorId}/wage`, { hourlyWage });
  return response.data;
}

export async function calculatePayroll(payload) {
  const response = await apiClient.post('/payroll/calculate', payload);
  return response.data;
}

export async function approvePayroll(id) {
  const response = await apiClient.patch(`/payroll/${id}/approve`);
  return response.data;
}

export async function payPayroll(id, payload = {}) {
  const response = await apiClient.patch(`/payroll/${id}/pay`, payload);
  return response.data;
}
