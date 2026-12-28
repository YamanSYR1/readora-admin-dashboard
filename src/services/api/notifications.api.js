import { ENDPOINTS } from '@/config/endpoints';
import { http } from '../http';
import { mapNotification } from '../mappers';

let cachedUnreadIds = [];
let markingAllInFlight = false;

async function list() {
  const response = await http.get(ENDPOINTS.notifications.list);
  const rawItems = Array.isArray(response?.notifications)
    ? response.notifications
    : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response)
        ? response
        : [];

  const items = rawItems
    .map(mapNotification)
    .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));

  cachedUnreadIds = items.filter((item) => !item.isRead && item.id).map((item) => item.id);

  return items;
}

async function markAsRead(id) {
  if (!id) return { id, isRead: true };

  await http.patch(ENDPOINTS.notifications.markRead(id));
  cachedUnreadIds = cachedUnreadIds.filter((itemId) => String(itemId) !== String(id));
  return { id, isRead: true };
}

async function markAllAsRead() {
  if (!cachedUnreadIds.length || markingAllInFlight) return { ok: true };

  markingAllInFlight = true;
  const ids = [...cachedUnreadIds];

  try {
    for (const id of ids) {
      await http.patch(ENDPOINTS.notifications.markRead(id));
      cachedUnreadIds = cachedUnreadIds.filter((itemId) => String(itemId) !== String(id));
    }
    return { ok: true };
  } finally {
    markingAllInFlight = false;
  }
}

export const notificationsApi = { list, markAsRead, markAllAsRead };