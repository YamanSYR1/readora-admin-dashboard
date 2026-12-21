import { ENDPOINTS } from '@/config/endpoints';
import { http } from '../http';
import { mapList, mapNotification } from '../mappers';

async function list() {
  const response = await http.get(ENDPOINTS.notifications.collection);
  return mapList(response, mapNotification);
}

async function markAsRead(id) {
  await http.patch(ENDPOINTS.notifications.markRead(id));
}

async function markAllAsRead() {
  await http.post(ENDPOINTS.notifications.markAllRead);
}

export const notificationsApi = { list, markAsRead, markAllAsRead };