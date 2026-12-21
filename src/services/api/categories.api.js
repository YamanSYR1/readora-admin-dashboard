import { ENDPOINTS } from '@/config/endpoints';
import { http } from '../http';
import { mapCategory, mapList, unwrap } from '../mappers';

async function list() {
  return mapList(await http.get(ENDPOINTS.categories.collection), mapCategory);
}

async function create({ name }) {
  return mapCategory(unwrap(await http.post(ENDPOINTS.categories.collection, { body: { name: name.trim() } })));
}

async function update(id, { name }) {
  return mapCategory(unwrap(await http.put(ENDPOINTS.categories.item(id), { body: { name: name.trim() } })));
}

async function remove(id) {
  await http.delete(ENDPOINTS.categories.item(id));
}

export const categoriesApi = { list, create, update, remove };
