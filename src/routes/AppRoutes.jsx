import { Route, Routes } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import ProfilePage from '@/pages/ProfilePage';
import NotFoundPage from '@/pages/NotFoundPage';
import BooksListPage from '@/pages/books/BooksListPage';
import BookCreatePage from '@/pages/books/BookCreatePage';
import BookEditPage from '@/pages/books/BookEditPage';
import CategoriesPage from '@/pages/categories/CategoriesPage';
import OrdersListPage from '@/pages/orders/OrdersListPage';
import OrderEditPage from '@/pages/orders/OrderEditPage';
import BorrowersPage from '@/pages/BorrowersPage';
import { GuestRoute, ProtectedRoute } from './guards';
import ReportsPage from '@/pages/reports/ReportsPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />

          <Route path="books" element={<BooksListPage />} />
          <Route path="books/create" element={<BookCreatePage />} />
          <Route path="books/:id/edit" element={<BookEditPage />} />

          <Route path="categories" element={<CategoriesPage />} />

          <Route path="orders" element={<OrdersListPage />} />
          <Route path="borrowers" element={<BorrowersPage />} />
          <Route path="orders/:id/edit" element={<OrderEditPage />} />

          <Route path="profile" element={<ProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />

          <Route path="orders" element={<OrdersListPage />} />
          <Route path="borrowers" element={<BorrowersPage />} />
          <Route path="orders/:id/edit" element={<OrderEditPage />} />
          <Route path="reports" element={<ReportsPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
