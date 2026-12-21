import { ENDPOINTS } from '@/config/endpoints';
import { http } from '../http';
import { mapOrder, mapPaginated, unwrap } from '../mappers';

async function list({ page, perPage, search, orderStatus, paymentStatus } = {}) {
  const response = await http.get(ENDPOINTS.orders.collection, {
    params: {
      page,
      per_page: perPage,
      search,
      order_status: orderStatus,
      payment_status: paymentStatus,
    },
  });
  return mapPaginated(response, mapOrder);
}

async function get(id) {
  return mapOrder(unwrap(await http.get(ENDPOINTS.orders.item(id))));
}

async function update(id, { paymentStatus, orderStatus }) {
  const response = await http.put(ENDPOINTS.orders.item(id), {
    body: { payment_status: paymentStatus, order_status: orderStatus },
  });
  return mapOrder(unwrap(response));
}

export const ordersApi = { list, get, update };
