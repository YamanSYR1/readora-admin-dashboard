import { ENDPOINTS } from '@/config/endpoints';
import { http } from '../http';
import { mapBook, mapPaginated, toBookFormData, unwrap } from '../mappers';

async function list({ page, perPage, search, searchBy, categoryId } = {}) {
  const response = await http.get(ENDPOINTS.books.collection, {
    params: {
      page,
      per_page: perPage,
      search,
      search_by: searchBy && searchBy !== 'all' ? searchBy : undefined,
      category_id: categoryId,
    },
  });
  return mapPaginated(response, mapBook);
}

async function get(id) {
  return mapBook(unwrap(await http.get(ENDPOINTS.books.item(id))));
}

async function create(values) {
  return mapBook(unwrap(await http.post(ENDPOINTS.books.collection, { body: toBookFormData(values) })));
}

async function update(id, values) {
  // PHP/Laravel cannot read multipart bodies sent with PUT, so we POST with a `_method` override.
  const body = toBookFormData(values);
  body.append('_method', 'PUT');
  return mapBook(unwrap(await http.post(ENDPOINTS.books.item(id), { body })));
}

async function remove(id) {
  await http.delete(ENDPOINTS.books.item(id));
}

export const booksApi = { list, get, create, update, remove };
