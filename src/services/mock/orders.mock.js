import { getOrderStatusIndex } from '@/constants/orders';
import ApiError from '../ApiError';
import { db, paginate, wait } from './db';

const notFound = () => new ApiError({ message: 'Order not found.', status: 404 });

async function list({ page = 1, perPage = 10, search = '', orderStatus = '', paymentStatus = '' } = {}) {
  await wait();
  const query = String(search).trim().toLowerCase();

  const rows = db.orders
    .filter((order) => !orderStatus || order.orderStatus === orderStatus)
    .filter((order) => !paymentStatus || order.paymentStatus === paymentStatus)
    .filter(
      (order) =>
        !query || order.userName.toLowerCase().includes(query) || String(order.id) === query,
    );

  return paginate(rows, page, perPage);
}

async function get(id) {
  await wait(200);
  const order = db.orders.find((item) => String(item.id) === String(id));
  if (!order) throw notFound();
  return { ...order };
}

async function update(id, { paymentStatus, orderStatus }) {
  await wait(500);
  const order = db.orders.find((item) => String(item.id) === String(id));
  if (!order) throw notFound();

  // Same rule the real backend must enforce: an order status can never go backwards.
  if (getOrderStatusIndex(orderStatus) < getOrderStatusIndex(order.orderStatus)) {
    throw new ApiError({
      message: 'The order status cannot go back to a previous stage.',
      status: 422,
      fieldErrors: { order_status: 'The order status cannot go back to a previous stage.' },
    });
  }

  order.paymentStatus = paymentStatus;
  order.orderStatus = orderStatus;
  return { ...order };
}

export const ordersMock = { list, get, update };
