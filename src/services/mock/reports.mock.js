import { db, wait } from './db';

function isWithinRange(isoDate, from, to) {
  if (!isoDate) return true;
  const datePart = String(isoDate).slice(0, 10);
  if (from && datePart < from) return false;
  if (to && datePart > to) return false;
  return true;
}

async function borrowedBooks({ from = '', to = '' } = {}) {
  await wait(220);

  const matchingOrders = db.orders.filter((order) => isWithinRange(order.createdAt, from, to));
  const countsByBookId = new Map();

  matchingOrders.forEach((order) => {
    (order.items || []).forEach(({ bookId, quantity }) => {
      const qty = Number(quantity) || 0;
      if (qty <= 0) return;
      countsByBookId.set(bookId, (countsByBookId.get(bookId) || 0) + qty);
    });
  });

  const items = [...countsByBookId.entries()]
    .map(([bookId, borrowedCount]) => {
      const book = db.books.find((entry) => entry.id === bookId);
      if (!book) return null;
      return {
        id: book.id,
        name: book.name,
        categoryName: book.categoryName,
        imageUrl: book.imageUrl,
        borrowedCount,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.borrowedCount - a.borrowedCount || a.name.localeCompare(b.name));

  const totalBorrowed = items.reduce((sum, item) => sum + item.borrowedCount, 0);

  return { totalBorrowed, items };
}

async function orders({ from = '', to = '' } = {}) {
  await wait(220);

  const items = db.orders
    .filter((order) => isWithinRange(order.createdAt, from, to))
    .map((order) => ({ ...order }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return { totalOrders: items.length, items };
}

export const reportsMock = { borrowedBooks, orders };