import apiClient from './apiClient';

export async function getBookings(params = {}) {
  const response = await apiClient.get('/bookings', { params });
  return response.data;
}

export async function getBookingById(id) {
  const response = await apiClient.get(`/bookings/${id}`);
  return response.data;
}

export async function createBooking(payload) {
  const response = await apiClient.post('/bookings', payload);
  return response.data;
}

export async function updateBooking(id, payload) {
  const response = await apiClient.patch(`/bookings/${id}`, payload);
  return response.data;
}

export async function approveBooking(id) {
  const response = await apiClient.post(`/bookings/${id}/approve`);
  return response.data;
}

export async function rejectBooking(id, rejectionReason) {
  const response = await apiClient.post(`/bookings/${id}/reject`, { rejectionReason });
  return response.data;
}

export async function cancelBooking(id) {
  const response = await apiClient.post(`/bookings/${id}/cancel`);
  return response.data;
}
