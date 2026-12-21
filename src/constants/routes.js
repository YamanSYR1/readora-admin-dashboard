export const ROUTES = {
  login: '/login',
  dashboard: '/',
  books: '/books',
  bookCreate: '/books/create',
  bookEdit: (id) => `/books/${id}/edit`,
  categories: '/categories',
  orders: '/orders',
  borrowers: '/borrowers',
  orderEdit: (id) => `/orders/${id}/edit`,
  reports: '/reports',
  profile: '/profile',
};