import { db, wait } from './db';

async function list() {
  await wait(200);
  return db.notifications
    .map((item) => ({ ...item }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function markAsRead(id) {
  await wait(120);
  const item = db.notifications.find((entry) => String(entry.id) === String(id));
  if (item) item.isRead = true;
}

async function markAllAsRead() {
  await wait(150);
  db.notifications.forEach((entry) => {
    entry.isRead = true;
  });
}

export const notificationsMock = { list, markAsRead, markAllAsRead };