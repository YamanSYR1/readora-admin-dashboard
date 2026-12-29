import ApiError from '../ApiError';
import { db, wait } from './db';

const withCount = (category) => ({
  ...category,
  booksCount: db.books.filter((book) => String(book.categoryId) === String(category.id)).length,
});

const nameTaken = (name) =>
  db.categories.some((c) => c.name.toLowerCase() === name.trim().toLowerCase());

async function list() {
  await wait(200);
  return db.categories.map(withCount);
}

async function create(values) {
  await wait(300);
  const name = typeof values === 'string' ? values.trim() : String(values?.name ?? '').trim();
  if (nameTaken(name)) {
    throw new ApiError({
      message: 'This category already exists.',
      status: 422,
      fieldErrors: { name: 'This category already exists.' },
    });
  }

  const category = { id: db.nextCategoryId++, name };
  db.categories.push(category);
  return withCount(category);
}

export const categoriesMock = { list, create };