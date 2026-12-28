import { ENDPOINTS } from '@/config/endpoints';
import { http } from '../http';
import { mapBook, mapOrder } from '../mappers';

function extractArray(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.items)) return response.items;
  return [];
}

function normalizeDate(value) {
  return value ? String(value).slice(0, 10) : '';
}

async function fetchOrdersInRange({ from, to } = {}) {
  const response = await http.get(ENDPOINTS.orders.list);
  const fromDate = normalizeDate(from);
  const toDate = normalizeDate(to);

  return extractArray(response)
    .map(mapOrder)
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

async function fetchBooksByName() {
  try {
    const response = await http.get(ENDPOINTS.books.list);
    const catalog = new Map();

    for (const raw of extractArray(response)) {
      const book = mapBook(raw);
      const key = book.name.trim().toLowerCase();
      if (key && !catalog.has(key)) {
        catalog.set(key, book);
      }
    }

    return catalog;
  } catch {
    return new Map();
  }
}

async function borrowedBooks({ from, to } = {}) {
  const [filteredOrders, booksByName] = await Promise.all([
    fetchOrdersInRange({ from, to }),
    fetchBooksByName(),
  ]);

  const grouped = new Map();
  let totalBorrowed = 0;

  for (const order of filteredOrders) {
    const orderBooks = Array.isArray(order.books) ? order.books : [];

    for (const book of orderBooks) {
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
  const items = await fetchOrdersInRange({ from, to });
  return { totalOrders: items.length, items };
}

export const reportsApi = { borrowedBooks, orders };