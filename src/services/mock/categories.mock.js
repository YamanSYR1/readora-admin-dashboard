import ApiError from '../ApiError';
import { db, wait } from './db';

const withCount = (category) => ({
  ...category,
  booksCount: db.books.filter((book) => String(book.categoryId) === String(category.id)).length,
});

const nameTaken = (name, ignoreId) =>
  db.categories.some(
    (c) => String(c.id) !== String(ignoreId) && c.name.toLowerCase() === name.trim().toLowerCase(),
  );

const duplicateError = () =>
  new ApiError({
    message: 'This category already exists.',
    status: 422,
    fieldErrors: { name: 'This category already exists.' },
  });

async function list() {
  await wait(200);
  return db.categories.map(withCount);
}

async function create(values) {
  await wait(300);
  const name = typeof values === 'string' ? values.trim() : String(values?.name ?? '').trim();
  if (nameTaken(name)) throw duplicateError();

  const category = { id: db.nextCategoryId++, name };
  db.categories.push(category);
  return withCount(category);
}

async function update(id, values) {
  await wait(300);
  const name = typeof values === 'string' ? values.trim() : String(values?.name ?? '').trim();
  const category = db.categories.find((item) => String(item.id) === String(id));
  if (!category) throw new ApiError({ message: 'Category not found.', status: 404 });
  if (nameTaken(name, id)) throw duplicateError();

  category.name = name;
  db.books.forEach((book) => {
    if (String(book.categoryId) === String(id)) book.categoryName = category.name;
  });
  return withCount(category);
}

async function remove(id) {
  await wait(300);
  const index = db.categories.findIndex((item) => String(item.id) === String(id));
  if (index === -1) throw new ApiError({ message: 'Category not found.', status: 404 });
  if (db.books.some((book) => String(book.categoryId) === String(id))) {
    throw new ApiError({
      message: 'This category still has books. Move or delete them first.',
      status: 409,
    });
  }
  db.categories.splice(index, 1);
}

export const categoriesMock = { list, create, update, remove };