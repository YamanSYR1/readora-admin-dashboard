import { db, wait } from './db';

function normalizeDate(value) {
  return value ? String(value).slice(0, 10) : '';
}

function getOrdersInRange({ from, to } = {}) {
  const fromDate = normalizeDate(from);
  const toDate = normalizeDate(to);

  return db.orders
    .map((order) => ({
      ...order,
      books: (order.books || []).map((book) => ({ ...book })),
    }))
    .filter((order) => {
      const orderDate = normalizeDate(order.createdAt);
      if (!orderDate) return false;
      if (fromDate && orderDate < fromDate) return false;
      if (toDate && orderDate > toDate) return false;
      return true;
    })
    .sort((a, b) => {
      const dateCompare = normalizeDate(b.createdAt).localeCompare(normalizeDate(a.createdAt));
      if (dateCompare !== 0) return dateCompare;
      return Number(b.id ?? 0) - Number(a.id ?? 0);
    });
}

async function borrowedBooks({ from, to } = {}) {
  await wait(250);
  const filteredOrders = getOrdersInRange({ from, to });
  const booksByName = new Map(
    db.books.map((book) => [book.name.trim().toLowerCase(), book]),
  );

  const grouped = new Map();
  let totalBorrowed = 0;

  for (const order of filteredOrders) {
    for (const book of order.books || []) {
      const rawName = String(book?.name ?? '').trim() || 'Unknown book';
      const key = rawName.toLowerCase();
      totalBorrowed += 1;

      const existing = grouped.get(key);
      if (existing) {
        existing.borrowedCount += 1;
      } else {
        const matched = booksByName.get(key);
        grouped.set(key, {
          id: matched?.id ?? key,
          name: matched?.name || rawName,
          imageUrl: matched?.imageUrl ?? null,
          categoryName: matched?.categoryName ?? '',
          borrowedCount: 1,
        });
      }
    }
  }

  const items = [...grouped.values()].sort(
    (a, b) => b.borrowedCount - a.borrowedCount || a.name.localeCompare(b.name),
  );

  return { totalBorrowed, items };
}

async function orders({ from, to } = {}) {
  await wait(250);
  const items = getOrdersInRange({ from, to });
  return { totalOrders: items.length, items };
}

export const reportsMock = { borrowedBooks, orders };