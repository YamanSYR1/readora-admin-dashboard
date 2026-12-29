import { humanize } from '@/utils/format';


export const ORDER_STATUSES = [
  { value: 'preparation', label: 'Preparation', tone: 'warning', description: 'Order is being prepared' },
  { value: 'sent', label: 'Sent', tone: 'primary', description: 'Order is on its way' },
  { value: 'recipient', label: 'Received', tone: 'success', description: 'Customer received the order' },
];

export const PAYMENT_STATUSES = [
  { value: 'unpaid', label: 'Unpaid', tone: 'danger', description: '' },
  { value: 'paid', label: 'Paid', tone: 'success', description: '' },
];

// بترجع انو الاوردر باني مرحلة هلق
export const getOrderStatusIndex = (value) => ORDER_STATUSES.findIndex((s) => s.value === value);

export const findOption = (list, value) => list.find((item) => item.value === value);

export const getOptionLabel = (list, value) => findOption(list, value)?.label ?? humanize(value);
