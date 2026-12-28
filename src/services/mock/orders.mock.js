import { getOrderStatusIndex } from '@/constants/orders';
import ApiError from '../ApiError';
import { db, paginate, wait } from './db';

const notFound = () => new ApiError({ message: 'Order not found.', status: 404 });

const cloneOrder = (order) => ({
  ...order,
  books: (order.books || []).map((book) => ({ ...book })),
});

async function list({ page = 1, perPage = 10, search = '', orderStatus = '', paymentStatus = '' } = {}) {
  await wait();
  const query = String(search ?? '').trim().toLowerCase();

  let rows = db.orders.map(cloneOrder);

  if (orderStatus) {
    rows = rows.filter((order) => order.orderStatus === orderStatus);
  }

  if (paymentStatus) {
    rows = rows.filter((order) => order.paymentStatus === paymentStatus);
  }

  if (query) {
    rows = rows.filter(
      (order) =>
        String(order.id ?? '').includes(query) ||
        order.userName.toLowerCase().includes(query) ||
        order.address.toLowerCase().includes(query) ||
        order.paymentMethod.toLowerCase().includes(query) ||
        order.books.some((book) => book.name.toLowerCase().includes(query)),
    );
  }

  return paginate(rows, page, perPage);
}

async function get(id) {
  await wait(200);
  const order = db.orders.find((item) => String(item.id) === String(id));
  if (!order) throw notFound();
  return cloneOrder(order);
}

async function update(id, values = {}) {
  await wait(300);
  const order = db.orders.find((item) => String(item.id) === String(id));
  if (!order) throw notFound();

  const orderStatus = values.orderStatus ?? values.order_status;
  const paymentStatus = values.paymentStatus ?? values.payment_status;

  if (orderStatus && getOrderStatusIndex(orderStatus) < getOrderStatusIndex(order.orderStatus)) {
    throw new ApiError({
      message: 'The order status cannot go back to a previous stage.',
      status: 422,
      fieldErrors: { order_status: 'The order status cannot go back to a previous stage.' },
    });
  }

  if (order.paymentStatus === 'paid' && paymentStatus === 'unpaid') {
    throw new ApiError({
      message: 'A paid order cannot be changed back to unpaid.',
      status: 422,
      fieldErrors: { payment_status: 'A paid order cannot be changed back to unpaid.' },
    });
  }

  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;
  return cloneOrder(order);
}

export const ordersMock = { list, get, update };