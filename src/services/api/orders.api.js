import { ENDPOINTS } from '@/config/endpoints';
import ApiError from '../ApiError';
import { http } from '../http';
import { mapOrder, mapPaginated, unwrap } from '../mappers';

function filterOrdersLocally(items, { search, orderStatus, paymentStatus }) {
  const query = String(search ?? '').trim().toLowerCase();
  let result = items;

  if (orderStatus) {
    result = result.filter((order) => order.orderStatus === orderStatus);
  }

  if (paymentStatus) {
    result = result.filter((order) => order.paymentStatus === paymentStatus);
  }

  if (!query) return result;

  return result.filter(
    (order) =>
      String(order.id ?? '').includes(query) ||
      order.userName.toLowerCase().includes(query) ||
      order.address.toLowerCase().includes(query) ||
      order.paymentMethod.toLowerCase().includes(query) ||
      order.books.some((book) => book.name.toLowerCase().includes(query))
  );
}

async function list({ page = 1, perPage = 10, search, orderStatus, paymentStatus } = {}) {
  const response = await http.get(ENDPOINTS.orders.list, {
    params: {
      page,
      per_page: perPage,
      search,
      order_status: orderStatus || undefined,
      payment_status: paymentStatus || undefined,
    },
  });

  const hasServerPagination =
    response &&
    !Array.isArray(response) &&
    (response.meta ||
      response.last_page != null ||
      response.lastPage != null ||
      response.current_page != null);

  if (hasServerPagination) {
    return mapPaginated(response, mapOrder);
  }

  const rawItems = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
      ? response.data
      : Array.isArray(response?.items)
        ? response.items
        : [];

  const filtered = filterOrdersLocally(rawItems.map(mapOrder), {
    search,
    orderStatus,
    paymentStatus,
  });

  const safePerPage = Math.max(1, Number(perPage) || 10);
  const total = filtered.length;
  const lastPage = Math.max(1, Math.ceil(total / safePerPage));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), lastPage);
  const start = (currentPage - 1) * safePerPage;

  return {
    items: filtered.slice(start, start + safePerPage),
    page: currentPage,
    perPage: safePerPage,
    total,
    lastPage,
  };
}

async function get(id) {
  const targetId = String(id);
  let page = 1;

  while (true) {
    const result = await list({ page, perPage: 100 });
    const found = (result.items || []).find((order) => String(order.id) === targetId);
    if (found) return found;

    const lastPage = result.lastPage || 1;
    if (!result.items?.length || page >= lastPage) break;
    page += 1;
  }

  throw new ApiError({ message: 'Order not found.', status: 404 });
}

async function update(id, values = {}) {
  const orderStatus = values.orderStatus ?? values.order_status;
  const paymentStatus = values.paymentStatus ?? values.payment_status;

  const response = await http.put(ENDPOINTS.orders.update(id), {
    body: {
      payment_status: paymentStatus,
      order_status: orderStatus,
    },
  });

  const raw = response ? unwrap(response) : null;
  if (
    raw &&
    typeof raw === 'object' &&
    ('order status' in raw || 'order_status' in raw || 'payment_status' in raw)
  ) {
    return mapOrder(raw);
  }

  return { id, orderStatus, paymentStatus };
}

export const ordersApi = { list, get, update };