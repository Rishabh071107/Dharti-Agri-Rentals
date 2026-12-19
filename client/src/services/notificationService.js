import apiClient from './apiClient';

export async function getNotifications(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
  );
  const response = await apiClient.get('/notifications', { params: cleanParams });
  return response.data;
}

export async function getUnreadNotificationCount() {
  const response = await apiClient.get('/notifications/unread-count');
  return response.data;
}

export async function markNotificationAsRead(id) {
  const response = await apiClient.patch(`/notifications/${id}/read`);
  return response.data;
}

export async function markAllNotificationsAsRead() {
  const response = await apiClient.patch('/notifications/read-all');
  return response.data;
}

export async function deleteNotification(id) {
  const response = await apiClient.delete(`/notifications/${id}`);
  return response.data;
}

export async function deleteReadNotifications() {
  const response = await apiClient.delete('/notifications/read');
  return response.data;
}
