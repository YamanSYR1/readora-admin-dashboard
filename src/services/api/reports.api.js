import { ENDPOINTS } from '@/config/endpoints';
import { http } from '../http';
import { mapBorrowedBooksReport, mapOrdersReport } from '../mappers';

async function borrowedBooks({ from, to } = {}) {
  const response = await http.get(ENDPOINTS.reports.borrowedBooks, {
    params: { from, to },
  });
  return mapBorrowedBooksReport(response);
}

async function orders({ from, to } = {}) {
  const response = await http.get(ENDPOINTS.reports.orders, {
    params: { from, to },
  });
  return mapOrdersReport(response);
}

export const reportsApi = { borrowedBooks, orders };