//بيقرا مسارات ال API من ملف واحد مشان يسهل التعديل عليها
export const ENDPOINTS = {
  auth: {
    login: '/login',
    logout: '/logout',
    me: '/me',
    profile: '/profile',
    password: '/password',
  },
  books: {
    list: '/index',
    create: '/createBook',
    update: (id) => `/UpdateBook/${id}`,
    remove: (id) => `/DeleteBook/${id}`,
  },
  categories: {
    list: '/getAllCategory',
    create: '/AddCategory',
  },
  orders: {
    list: '/showAllOrder',
    update: (id) => `/updateOrder/${id}`,
  },

  notifications: {
    list: '/notifications',
    markRead: (id) => `/Readnotifications/${id}`,
  },
};