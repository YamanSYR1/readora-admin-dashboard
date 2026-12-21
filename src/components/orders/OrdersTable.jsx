import { Link } from 'react-router-dom';
import { buttonClass } from '@/components/ui/Button';
import DataTable from '@/components/ui/DataTable';
import Icon from '@/components/ui/Icon';
import { ROUTES } from '@/constants/routes';
import { formatCurrency, formatDate, humanize } from '@/utils/format';
import { OrderStatusBadge, PaymentStatusBadge } from './OrderBadges';

/** Orders table, reused by the Orders page, Reports page and the dashboard ("recent orders"). */
export default function OrdersTable({
  orders,
  loading,
  error,
  onRetry,
  emptyTitle,
  emptyDescription,
  compact = false,
  showDate = false,
}) {
  const columns = [
    { key: 'id', header: 'ID', width: 80, render: (order) => `#${order.id}` },
    { key: 'userName', header: 'User', render: (order) => <span className="table__strong">{order.userName}</span> },
    ...(showDate
      ? [{ key: 'createdAt', header: 'Date', className: 'table__nowrap', render: (order) => formatDate(order.createdAt) }]
      : []),
    { key: 'orderStatus', header: 'Order status', render: (order) => <OrderStatusBadge value={order.orderStatus} /> },
    {
      key: 'paymentStatus',
      header: 'Payment status',
      render: (order) => <PaymentStatusBadge value={order.paymentStatus} />,
    },
    { key: 'totalAmount', header: 'Total amount', render: (order) => formatCurrency(order.totalAmount) },
    ...(compact
      ? []
      : [
        { key: 'address', header: 'Address' },
        { key: 'paymentMethod', header: 'Payment method', render: (order) => humanize(order.paymentMethod) },
      ]),
    {
      key: 'actions',
      header: '',
      align: 'right',
      className: 'table__cell--sticky',
      render: (order) => (
        <Link
          to={ROUTES.orderEdit(order.id)}
          className={buttonClass({ variant: 'ghost', size: 'sm' })}
          aria-label={`Edit order ${order.id}`}
        >
          <Icon name="edit" size={16} />
          <span>Edit</span>
        </Link>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={orders}
      loading={loading}
      error={error}
      onRetry={onRetry}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
    />
  );
}