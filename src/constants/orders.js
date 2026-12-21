import { humanize } from '@/utils/format';

/**
 * The ORDER of this array matters: it is the lifecycle of an order.
 * An order can only move forward (preparation -> sent -> recipient), never backwards.
 * `value` must match what your backend returns.
 */
export const ORDER_STATUSES = [
  { value: 'preparation', label: 'Preparation', tone: 'warning', description: 'The order is being prepared' },
  { value: 'sent', label: 'Sent', tone: 'primary', description: 'The order is on its way' },
  { value: 'recipient', label: 'Received', tone: 'success', description: 'The customer received the order' },
];

export const PAYMENT_STATUSES = [
  { value: 'unpaid', label: 'Unpaid', tone: 'danger', description: 'Payment has not been received' },
  { value: 'paid', label: 'Paid', tone: 'success', description: 'Payment has been received' },
];

export const getOrderStatusIndex = (value) => ORDER_STATUSES.findIndex((s) => s.value === value);

export const findOption = (list, value) => list.find((item) => item.value === value);

export const getOptionLabel = (list, value) => findOption(list, value)?.label ?? humanize(value);
