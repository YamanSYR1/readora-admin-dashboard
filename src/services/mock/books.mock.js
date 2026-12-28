import ApiError from '../ApiError';
import { db, paginate, readFileAsDataUrl, wait } from './db';

const notFound = () => new ApiError({ message: 'Book not found.', status: 404 });

const textIncludes = (value, query) => String(value ?? '').toLowerCase().includes(query);

function matchesSearch(book, searchBy, query) {
  switch (searchBy) {
    case 'id':
      return String(book.id) === query;
    case 'quantity':
      return String(book.quantity) === query;
    case 'price': {
      const target = Number(query);
      return Number.isNaN(target)
        ? String(book.price).includes(query)
        : Number(book.price) === target;
    }
    case 'name':
      return textIncludes(book.name, query);
    case 'author':
      return textIncludes(book.author, query);
    default:
      return (
        textIncludes(book.name, query) ||
        textIncludes(book.author, query) ||
        textIncludes(book.categoryName, query) ||
        String(book.quantity) === query ||
        String(book.price) === query ||
        String(book.id) === query
      );
  }
}

async function list({ page = 1, perPage = 10, search = '', searchBy = 'all', categoryId = '' } = {}) {
  await wait();
  const query = String(search ?? '').trim().toLowerCase();
  const field = searchBy || 'all';

  const rows = db.books
    .filter((book) => !categoryId || String(book.categoryId) === String(categoryId))
    .filter((book) => !query || matchesSearch(book, field, query));

  return paginate(rows, page, perPage);
}

async function get(id) {
  await wait(200);
  const book = db.books.find((item) => String(item.id) === String(id));
  if (!book) throw notFound();
  return { ...book };
}

async function buildFields(values, current = {}) {
  const category = db.categories.find((item) => String(item.id) === String(values.categoryId));
  let imageUrl = current.imageUrl ?? null;
  if (values.removeImage) imageUrl = null;
  if (values.image instanceof File) imageUrl = await readFileAsDataUrl(values.image);

  return {
    name: values.name.trim(),
    author: values.author.trim(),
    description: values.description.trim(),
    quantity: Number(values.quantity),
    price: Number(values.price),
    evaluation: Number(values.evaluation),
    categoryId: category ? category.id : null,
    categoryName: category ? category.name : '',
    imageUrl,
  };
}

async function create(values) {
  await wait(400);
  const book = { id: db.nextBookId++, ...(await buildFields(values)) };
  db.books.push(book);
  return { ...book };
}

async function update(id, values) {
  await wait(400);
  const index = db.books.findIndex((item) => String(item.id) === String(id));
  if (index === -1) throw notFound();
  db.books[index] = { ...db.books[index], ...(await buildFields(values, db.books[index])) };
  return { ...db.books[index] };
}

async function remove(id) {
  await wait(300);
  const index = db.books.findIndex((item) => String(item.id) === String(id));
  if (index === -1) throw notFound();
  db.books.splice(index, 1);
}

export const booksMock = { list, get, create, update, remove };