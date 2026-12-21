/**
 * ALL backend routes live here.
 * If your backend uses different URLs, this is the first file to edit.
 * (Field names are adjusted in services/mappers.js)
 */
export const ENDPOINTS = {
  auth: {
    login: '/admin/login',
    logout: '/admin/logout',
    me: '/admin/me',
    profile: '/admin/profile',
    password: '/admin/password',
  },
  books: {
    collection: '/admin/books',
    item: (id) => `/admin/books/${id}`,
  },
  categories: {
    collection: '/admin/categories',
    item: (id) => `/admin/categories/${id}`,
  },
  orders: {
    collection: '/admin/orders',
    item: (id) => `/admin/orders/${id}`,
  },
  notifications: {
    collection: '/admin/notifications',
    markRead: (id) => `/admin/notifications/${id}/read`,
    markAllRead: '/admin/notifications/read-all',
  },
  reports: {
    borrowedBooks: '/admin/reports/borrowed-books',
    orders: '/admin/reports/orders',
  },
};