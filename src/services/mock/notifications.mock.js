import { db, wait } from './db';

async function list() {
  await wait(200);
  return db.notifications
    .map((item) => ({ ...item }))
    .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));
}

async function markAsRead(id) {
  await wait(150);
  const target = db.notifications.find((item) => String(item.id) === String(id));
  if (target) target.isRead = true;
  return { id, isRead: true };
}

async function markAllAsRead() {
  await wait(200);
  db.notifications.forEach((item) => {
    item.isRead = true;
  });
  return { ok: true };
}

async function clearAll() {
  await wait(200);
  db.notifications.length = 0;
  return { ok: true };
}

export const notificationsMock = { list, markAsRead, markAllAsRead, clearAll };