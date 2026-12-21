import { env } from '@/config/env';

/**
 * Translation layer between the BACKEND shape (snake_case) and the shape used by the UI (camelCase).
 * If your backend names a field differently, fix it here and nothing else needs to change.
 */

/** Turns "covers/a.jpg" into "/storage/covers/a.jpg". Absolute URLs and data URLs are untouched. */
export function resolveMediaUrl(path) {
  if (!path) return null;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return `${env.mediaUrl.replace(/\/$/, '')}/${String(path).replace(/^\//, '')}`;
}

/**
 * Accepts the usual Laravel shapes:
 *   [ ... ]                                     (plain array)
 *   { data: [...], meta: { total, ... } }       (API Resource collection)
 *   { data: [...], total, current_page, ... }   (raw paginator)
 */
export function mapPaginated(response, mapItem) {
  const rows = Array.isArray(response) ? response : (response && (response.data ?? response.items)) || [];
  const meta = (response && !Array.isArray(response) && (response.meta ?? response)) || {};

  const total = Number(meta.total ?? rows.length);
  const perPage = Number(meta.per_page ?? meta.perPage ?? (rows.length || 10));
  const page = Number(meta.current_page ?? meta.page ?? 1);
  const lastPage = Number(meta.last_page ?? Math.max(1, Math.ceil(total / perPage)));

  return { items: rows.map(mapItem), total, page, perPage, lastPage };
}

export function mapList(response, mapItem) {
  const rows = Array.isArray(response) ? response : (response && (response.data ?? response.items)) || [];
  return rows.map(mapItem);
}

/** Single resource: { data: {...} } or {...} */
export const unwrap = (response) => (response && response.data !== undefined ? response.data : response);

export const mapAdmin = (raw) => ({
  id: raw.id,
  name: raw.name ?? '',
  email: raw.email ?? '',
});

export const mapCategory = (raw) => ({
  id: raw.id,
  name: raw.name ?? '',
  booksCount: raw.books_count ?? raw.booksCount ?? null,
});

export const mapBook = (raw) => ({
  id: raw.id,
  name: raw.name ?? '',
  author: raw.author ?? '',
  description: raw.description ?? '',
  price: Number(raw.price ?? 0),
  quantity: Number(raw.quantity ?? 0),
  evaluation: Number(raw.evaluation ?? 0),
  imageUrl: resolveMediaUrl(raw.image_url ?? raw.image),
  categoryId: raw.category_id ?? (raw.category && raw.category.id) ?? null,
  categoryName: (raw.category && raw.category.name) ?? raw.category_name ?? '',
});

export const mapOrder = (raw) => ({
  id: raw.id,
  userId: raw.user_id ?? (raw.user && typeof raw.user === 'object' ? raw.user.id : null) ?? null,
  userName: (raw.user && (raw.user.name ?? raw.user)) ?? raw.user_name ?? '',
  orderStatus: raw.order_status ?? '',
  paymentStatus: raw.payment_status ?? '',
  totalAmount: Number(raw.total_amount ?? 0),
  address: raw.address ?? '',
  paymentMethod: raw.payment_method ?? '',
  createdAt: raw.created_at ?? raw.createdAt ?? '',
});

export const mapNotification = (raw) => {
  const payload = raw.data && typeof raw.data === 'object' ? raw.data : raw;
  const orderId = payload.order_id ?? payload.orderId ?? raw.order_id ?? raw.orderId ?? null;
  const userName = payload.user_name ?? payload.userName ?? raw.user_name ?? raw.userName ?? '';
  const isRead =
    raw.is_read !== undefined
      ? Boolean(raw.is_read)
      : raw.isRead !== undefined
        ? Boolean(raw.isRead)
        : Boolean(raw.read_at);

  return {
    id: raw.id,
    orderId,
    userName,
    title: payload.title ?? raw.title ?? (orderId ? `New order #${orderId}` : 'New borrowing order'),
    message:
      payload.message ??
      raw.message ??
      (userName ? `${userName} placed a new borrowing order.` : 'A new borrowing order has arrived.'),
    isRead,
    createdAt: raw.created_at ?? raw.createdAt ?? '',
  };
};

export const mapBorrowedBookReportItem = (raw) => {
  const book = raw.book && typeof raw.book === 'object' ? raw.book : raw;
  return {
    id: book.id ?? raw.book_id ?? raw.id,
    name: book.name ?? raw.book_name ?? '',
    categoryName:
      (book.category && book.category.name) ??
      (raw.category && raw.category.name) ??
      raw.category_name ??
      book.category_name ??
      '',
    imageUrl: resolveMediaUrl(book.image_url ?? book.image ?? raw.image_url ?? raw.image),
    borrowedCount: Number(
      raw.borrowed_count ?? raw.borrowedCount ?? raw.total_borrowed ?? raw.copies_borrowed ?? raw.quantity ?? 0,
    ),
  };
};

export function mapBorrowedBooksReport(response) {
  const body = response && response.data && !Array.isArray(response.data) ? response.data : response;
  const rows = Array.isArray(body)
    ? body
    : (body && (body.books ?? body.items ?? body.data)) || [];
  const items = rows.map(mapBorrowedBookReportItem);
  const totalBorrowed = Number(
    (body && !Array.isArray(body) && (body.total_borrowed ?? body.totalBorrowed ?? body.total)) ??
    items.reduce((sum, item) => sum + item.borrowedCount, 0),
  );

  return { totalBorrowed, items };
}

export function mapOrdersReport(response) {
  const body = response && response.data && !Array.isArray(response.data) ? response.data : response;
  const rows = Array.isArray(body)
    ? body
    : (body && (body.orders ?? body.items ?? body.data)) || [];
  const items = rows.map(mapOrder);
  const totalOrders = Number(
    (body && !Array.isArray(body) && (body.total_orders ?? body.totalOrders ?? body.total)) ?? items.length,
  );

  return { totalOrders, items };
}

/** UI book values -> multipart body expected by the backend. */
export function toBookFormData(values) {
  const form = new FormData();
  form.append('name', values.name.trim());
  form.append('author', values.author.trim());
  form.append('description', values.description.trim());
  form.append('quantity', values.quantity);
  form.append('price', values.price);
  form.append('evaluation', values.evaluation);
  form.append('category_id', values.categoryId);
  if (values.image instanceof File) form.append('image', values.image);
  if (values.removeImage) form.append('remove_image', '1');
  return form;
}
