import { ENDPOINTS } from '@/config/endpoints';
import { http } from '../http';
import { mapNotification } from '../mappers';

const DISMISSED_KEY = 'readora_dismissed_notifications';

let cachedUnreadIds = [];
let cachedVisibleIds = [];
let markingAllInFlight = false;

function readDismissed() {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
  } catch {
    return new Set();
  }
}

function writeDismissed(idsSet) {
  try {
    localStorage.setItem(DISMISSED_KEY, JSON.stringify([...idsSet]));
  } catch {
    // ignore storage errors
  }
}

async function list() {
  const response = await http.get(ENDPOINTS.notifications.list);
  const rawItems = Array.isArray(response?.notifications)
    ? response.notifications
    : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response)
        ? response
        : [];

  const allItems = rawItems
    .map(mapNotification)
    .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));

  const dismissed = readDismissed();
  const serverIds = new Set(allItems.map((item) => String(item.id)));
  const activeDismissed = new Set([...dismissed].filter((id) => serverIds.has(id)));
  if (activeDismissed.size !== dismissed.size) writeDismissed(activeDismissed);

  const items = allItems.filter((item) => !activeDismissed.has(String(item.id)));

  cachedVisibleIds = items.filter((item) => item.id).map((item) => item.id);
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

async function clearAll(ids = cachedVisibleIds) {
  const dismissed = readDismissed();
  ids.forEach((id) => {
    if (id != null && id !== '') dismissed.add(String(id));
  });
  writeDismissed(dismissed);
  cachedVisibleIds = [];

  if (cachedUnreadIds.length) {
    await markAllAsRead();
  }

  return { ok: true };
}

export const notificationsApi = { list, markAsRead, markAllAsRead, clearAll };