import { env } from '@/config/env';
import { authApi } from './api/auth.api';
import { booksApi } from './api/books.api';
import { categoriesApi } from './api/categories.api';
import { notificationsApi } from './api/notifications.api';
import { ordersApi } from './api/orders.api';
import { reportsApi } from './api/reports.api';
import { authMock } from './mock/auth.mock';
import { booksMock } from './mock/books.mock';
import { categoriesMock } from './mock/categories.mock';
import { notificationsMock } from './mock/notifications.mock';
import { ordersMock } from './mock/orders.mock';
import { reportsMock } from './mock/reports.mock';

/**
 * The rest of the app imports ONLY from here.
 * Real backend or fake data is decided by VITE_USE_MOCK in the .env file.
 * Both implementations expose exactly the same functions and return the same shapes.
 */
export const authService = env.useMock ? authMock : authApi;
export const booksService = env.useMock ? booksMock : booksApi;
export const categoriesService = env.useMock ? categoriesMock : categoriesApi;
export const ordersService = env.useMock ? ordersMock : ordersApi;
export const notificationsService = env.useMock ? notificationsMock : notificationsApi;
export const reportsService = env.useMock ? reportsMock : reportsApi;