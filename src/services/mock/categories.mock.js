import ApiError from '../ApiError';
import { db, wait } from './db';

const withCount = (category) => ({
  ...category,
  booksCount: db.books.filter((book) => book.categoryId === category.id).length,
});

const nameTaken = (name, ignoreId) =>
  db.categories.some((c) => c.id !== ignoreId && c.name.toLowerCase() === name.trim().toLowerCase());

const duplicateError = () =>
  new ApiError({
    message: 'This category already exists.',
    status: 422,
    fieldErrors: { name: 'This category already exists.' },
  });

async function list() {
  await wait(250);
  return db.categories.map(withCount);
}

async function create({ name }) {
  await wait(400);
  if (nameTaken(name)) throw duplicateError();
  const category = { id: db.nextCategoryId++, name: name.trim() };
  db.categories.push(category);
  return withCount(category);
}

async function update(id, { name }) {
  await wait(400);
  const category = db.categories.find((item) => item.id === id);
  if (!category) throw new ApiError({ message: 'Category not found.', status: 404 });
  if (nameTaken(name, id)) throw duplicateError();
  category.name = name.trim();
  // keep the denormalised name on books in sync
  db.books.forEach((book) => {
    if (book.categoryId === id) book.categoryName = category.name;
  });
  return withCount(category);
}

async function remove(id) {
  await wait(400);
  const index = db.categories.findIndex((item) => item.id === id);
  if (index === -1) throw new ApiError({ message: 'Category not found.', status: 404 });
  if (db.books.some((book) => book.categoryId === id)) {
    throw new ApiError({
      message: 'This category still has books. Move or delete them first.',
      status: 409,
    });
  }
  db.categories.splice(index, 1);
}

export const categoriesMock = { list, create, update, remove };
