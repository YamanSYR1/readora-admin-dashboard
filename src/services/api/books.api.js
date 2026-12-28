import { ENDPOINTS } from '@/config/endpoints';
import ApiError from '../ApiError';
import { http } from '../http';
import { mapBook, mapPaginated, toBookFormData, unwrap } from '../mappers';
import { categoriesApi } from './categories.api';

async function attachCategoryIds(books) {
  const needsLookup = books.some((book) => book.categoryId == null && book.categoryName);
  if (!needsLookup) return books;

  try {
    const categories = await categoriesApi.list();
    const idByName = new Map(
      categories.map((cat) => [String(cat.name ?? '').trim().toLowerCase(), cat.id]),
    );

    return books.map((book) => {
      if (book.categoryId != null || !book.categoryName) return book;
      const matchedId = idByName.get(book.categoryName.trim().toLowerCase());
      return matchedId != null ? { ...book, categoryId: matchedId } : book;
    });
  } catch {
    return books;
  }
}

function filterBooksLocally(items, { search, searchBy, categoryId }) {
  const query = String(search ?? '').trim().toLowerCase();
  const field = searchBy || 'all';
  let result = items;

  if (categoryId && result.some((book) => book.categoryId != null)) {
    result = result.filter((book) => String(book.categoryId) === String(categoryId));
  }

  if (!query) return result;

  return result.filter((book) => {
    if (field === 'id') return String(book.id) === query;
    if (field === 'quantity') return String(book.quantity) === query;
    if (field === 'price') {
      const target = Number(query);
      return Number.isNaN(target)
        ? String(book.price).includes(query)
        : Number(book.price) === target;
    }
    if (field === 'name') return book.name.toLowerCase().includes(query);
    if (field === 'author') return book.author.toLowerCase().includes(query);

    return (
      book.name.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query) ||
      book.categoryName.toLowerCase().includes(query) ||
      String(book.quantity) === query ||
      String(book.price) === query ||
      String(book.id) === query
    );
  });
}

async function list({ page = 1, perPage = 10, search, searchBy, categoryId } = {}) {
  const response = await http.get(ENDPOINTS.books.list, {
    params: {
      page,
      per_page: perPage,
      search,
      search_by: searchBy && searchBy !== 'all' ? searchBy : undefined,
      category_id: categoryId,
    },
  });

  const hasServerPagination =
    response &&
    !Array.isArray(response) &&
    (response.meta ||
      response.last_page != null ||
      response.lastPage != null ||
      response.current_page != null);

  if (hasServerPagination) {
    const paginated = mapPaginated(response, mapBook);
    return { ...paginated, items: await attachCategoryIds(paginated.items) };
  }

  const rawItems = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response?.items)
        ? response.items
        : [];

  const hydrated = await attachCategoryIds(rawItems.map(mapBook));
  const filtered = filterBooksLocally(hydrated, { search, searchBy, categoryId });
  const safePerPage = Math.max(1, Number(perPage) || 10);
  const total = filtered.length;
  const lastPage = Math.max(1, Math.ceil(total / safePerPage));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), lastPage);
  const start = (currentPage - 1) * safePerPage;

  return {
    items: filtered.slice(start, start + safePerPage),
    page: currentPage,
    perPage: safePerPage,
    total,
    lastPage,
  };
}

async function get(id) {
  const targetId = String(id);
  let page = 1;

  while (true) {
    const result = await list({ page, perPage: 100 });
    const found = (result.items || []).find((book) => String(book.id) === targetId);
    if (found) return found;

    const lastPage = result.lastPage || 1;
    if (!result.items?.length || page >= lastPage) break;
    page += 1;
  }

  throw new ApiError({ message: 'Book not found.', status: 404 });
}

async function create(values) {
  return mapBook(unwrap(await http.post(ENDPOINTS.books.create, { body: toBookFormData(values) })));
}

async function update(id, values) {
  const body = toBookFormData(values);
  body.append('_method', 'PUT');
  return mapBook(unwrap(await http.post(ENDPOINTS.books.update(id), { body })));
}

async function remove(id) {
  await http.delete(ENDPOINTS.books.remove(id));
}

export const booksApi = { list, get, create, update, remove };