/**
 * In-memory fake database used when VITE_USE_MOCK=true.
 * Data resets every time the page is reloaded.
 */

export const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

export const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export function paginate(rows, page = 1, perPage = 10) {
  const total = rows.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const start = (page - 1) * perPage;
  return { items: rows.slice(start, start + perPage), total, page, perPage, lastPage };
}

const COVER_COLORS = ['#1A6BFF', '#12B76A', '#F79009', '#7A5AF8', '#EE46BC', '#0BA5EC'];

function makeCover(title, index) {
  const color = COVER_COLORS[index % COVER_COLORS.length];
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='420' viewBox='0 0 300 420'>` +
    `<rect width='300' height='420' rx='18' fill='${color}'/>` +
    `<rect x='22' y='22' width='256' height='376' rx='12' fill='none' stroke='white' stroke-opacity='.55' stroke-width='3'/>` +
    `<text x='150' y='215' fill='white' font-family='Arial' font-size='32' font-weight='700' text-anchor='middle'>${title}</text>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const categories = [
  { id: 1, name: 'Business & Economics' },
  { id: 2, name: 'Children Books' },
  { id: 3, name: 'Biology & Memoir' },
  { id: 4, name: 'Fiction' },
  { id: 5, name: 'Science' },
];

const bookNames = [
  'Book1', 'Book2', 'Book3', 'Deep Work', 'The Hobbit', 'Cosmos', 'Atomic Habits', 'Matilda',
  'The Selfish Gene', 'Sapiens', 'Dune', 'Educated', 'Zero to One', 'The Gruffalo', 'Brave New World',
  'Becoming', 'A Brief History of Time', 'Good Economics', 'Charlotte Web', 'Silent Spring',
  'Neuromancer', 'Thinking Fast and Slow', 'The Alchemist', 'Kindred',
];
const authors = ['qweew', 'afds', 'Cal Newport', 'J. R. R. Tolkien', 'Carl Sagan', 'James Clear', 'Roald Dahl', 'Richard Dawkins'];

const books = bookNames.map((name, i) => {
  const category = categories[i % categories.length];
  return {
    id: i + 1,
    name,
    author: authors[i % authors.length],
    description: i < 3 ? 'qewqwewq' : `A short description for ${name}.`,
    price: 12 + (i % 6) * 3,
    quantity: i === 0 ? 0 : (i * 7) % 31,
    evaluation: Number((3 + (i % 5) * 0.5).toFixed(2)),
    imageUrl: i === 2 ? null : makeCover(name.slice(0, 14), i),
    categoryId: category.id,
    categoryName: category.name,
  };
});

const userNames = ['mohamad', 'mouhanad', 'sara', 'lina', 'omar', 'huda', 'yazan'];
const orderStatuses = ['preparation', 'preparation', 'sent', 'recipient'];

const daysAgoIso = (days, hoursOffset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(date.getHours() - hoursOffset);
  return date.toISOString();
};

const orders = Array.from({ length: 14 }, (_, i) => {
  const firstBook = books[i % 10];
  const secondBook = books[(i + 3) % 10];
  return {
    id: i + 1,
    userName: userNames[i % userNames.length],
    orderStatus: orderStatuses[i % orderStatuses.length],
    paymentStatus: i % 3 === 0 ? 'paid' : 'unpaid',
    totalAmount: 12 * ((i % 4) + 1),
    address: ['Damascus - Mazzeh', 'Aleppo - Aziziyah', 'Homs - Inshaat', 'Latakia - Center'][i % 4],
    paymentMethod: 'sham_cash',
    createdAt: daysAgoIso(i * 3, i % 5),
    items: [
      { bookId: firstBook.id, quantity: (i % 3) + 1 },
      ...(i % 2 === 0 ? [{ bookId: secondBook.id, quantity: 1 }] : []),
    ],
  };
});

const notifications = orders.slice(0, 6).map((order, index) => ({
  id: index + 1,
  orderId: order.id,
  userName: order.userName,
  title: `New order #${order.id}`,
  message: `${order.userName} submitted a new borrowing order.`,
  isRead: index >= 3,
  createdAt: daysAgoIso(index === 0 ? 0 : index, index * 2),
}));

export const db = {
  admin: { id: 1, name: 'Mouhanad', email: 'admin@readora.app', password: '12345678' },
  categories,
  books,
  orders,
  notifications,
  nextBookId: books.length + 1,
  nextCategoryId: categories.length + 1,
};
