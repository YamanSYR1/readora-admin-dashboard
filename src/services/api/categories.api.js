import { ENDPOINTS } from '@/config/endpoints';
import { http } from '../http';
import { unwrap } from '../mappers';

function normalizeCategory(raw, index) {
  if (typeof raw === 'string') {
    return { id: raw || index + 1, name: raw, booksCount: null };
  }

  const booksCount = raw?.books_count ?? raw?.booksCount;
  return {
    id: raw?.id ?? raw?.name ?? index + 1,
    name: raw?.name ?? '',
    booksCount: booksCount == null || booksCount === '' ? null : Number(booksCount),
  };
}

async function list() {
  const response = await http.get(ENDPOINTS.categories.list);
  const rawItems = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response?.categories)
        ? response.categories
        : Array.isArray(response?.items)
          ? response.items
          : [];

  return rawItems.map(normalizeCategory);
}

async function create(values) {
  const name = typeof values === 'string' ? values.trim() : String(values?.name ?? '').trim();
  const response = await http.post(ENDPOINTS.categories.create, {
    body: { name },
  });

  const created = response?.category ?? (response ? unwrap(response) : null);
  if (created && (created.id != null || created.name)) {
    return normalizeCategory(created, 0);
  }

  return { id: name, name, booksCount: 0 };
}

export const categoriesApi = { list, create };