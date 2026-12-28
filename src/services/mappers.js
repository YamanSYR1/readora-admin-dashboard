import { env } from '@/config/env';

//طبقة ترجمة بتحول البيانات من شكلها الخام من الباك اند لشكلها النهائي اللي بيستخدم بالواجهة الامامية

// تحويل مسار الوسائط إلى URL كامل
export function resolveMediaUrl(path) {
  if (!path) return null;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  return `${env.mediaUrl.replace(/\/$/, '')}/${String(path).replace(/^\//, '')}`;
}

/**
 بتحول استجابة الباك اند لشكلها النهائي للواجهة الامامية
 - response: الاستجابة الخام من الباك اند
 - mapItem: دالة ترجمة لكل عنصر في القائمة
 - meta: بيانات وصفية مثل العدد الكلي للصفحات والصفحة الحالية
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

export const unwrap = (response) => (response && response.data !== undefined ? response.data : response);

export const mapAdmin = (raw) => ({
  id: raw.id,
  name: raw.name ?? '',
  email: raw.email ?? '',
  phone: raw.phone ?? '',
  role: raw.role ?? '',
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
  imageUrl: resolveMediaUrl(raw.image_url || raw.image),
  categoryId: raw.category_id ?? (raw.category && raw.category.id) ?? null,
  categoryName:
    (typeof raw.category === 'string' ? raw.category : raw.category?.name) ||
    raw.category_name ||
    '',
});

export const mapOrder = (raw) => ({
  id: raw.id ?? null,
  userId: raw.user_id ?? raw.user?.id ?? null,
  userName: raw['user name'] || raw['user Name'] || raw.user_name || raw.user?.name || '',
  orderStatus: raw['order status'] || raw.order_status || '',
  paymentStatus: raw.payment_status ?? '',
  totalAmount: Number(raw['total Amount'] ?? raw.total_amount ?? 0),
  paymentMethod: raw.payment_method ?? '',
  address: raw.address ?? '',
  billingAddress: raw.billing_address ?? '',
  createdAt: raw.created_at ?? null,
  books: Array.isArray(raw.books)
    ? raw.books.map((book) => ({
        name: book.name ?? '',
        price: Number(book.price ?? 0),
        returnDate: book['return date'] ?? book.return_date ?? null,
      }))
    : [],
});

export const mapNotification = (raw) => {
  const orderId = raw?.order_id ?? null;

  return {
    id: raw?.id ?? '',
    orderId,
    userId: raw?.user_id ?? null,
    userName: raw?.user_name ?? '',
    title: orderId != null ? `New order #${orderId}` : 'Notification',
    message: raw?.message ?? '',
    isRead: raw?.is_read === true || raw?.is_read === 1 || raw?.is_read === '1',
    createdAt: raw?.created_at ?? null,
  };
};

//التحويل من نموذج الكتاب لل FormData لإرسالها للباك اند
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
