import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/orders/OrderBadges';
import Button from '@/components/ui/Button';
import ErrorState from '@/components/ui/ErrorState';
import RadioCardGroup from '@/components/ui/RadioCardGroup';
import Spinner from '@/components/ui/Spinner';
import { getOrderStatusIndex, ORDER_STATUSES, PAYMENT_STATUSES } from '@/constants/orders';
import { ROUTES } from '@/constants/routes';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useRequest } from '@/hooks/useRequest';
import { ordersService } from '@/services';
import { formatCurrency, humanize } from '@/utils/format';
import { pickServerErrors } from '@/utils/validators';
import './OrderEditPage.css';

function OrderSummary({ order }) {
  const items = [
    ['Customer', order.userName],
    ['Total amount', formatCurrency(order.totalAmount)],
    ['Address', order.address],
    ['Payment method', humanize(order.paymentMethod)],
  ];

  return (
    <dl className="order-summary">
      {items.map(([label, value]) => (
        <div key={label} className="order-summary__item">
          <dt>{label}</dt>
          <dd>{value || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

function OrderEditForm({ order }) {
  const navigate = useNavigate();
  const toast = useToast();

  const [paymentStatus, setPaymentStatus] = useState(order.paymentStatus);
  const [orderStatus, setOrderStatus] = useState(order.orderStatus);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const currentStageIndex = getOrderStatusIndex(order.orderStatus);
  const isFinalStage = currentStageIndex === ORDER_STATUSES.length - 1;
  const isPaymentLocked = order.paymentStatus === 'paid';
  const hasChanges = paymentStatus !== order.paymentStatus || orderStatus !== order.orderStatus;

  const paymentStatusOptions = PAYMENT_STATUSES.map((status) => ({
    ...status,
    disabled: isPaymentLocked && status.value === 'unpaid',
  }));

  // RULE: the order status can only move forward. Earlier stages are disabled.
  const orderStatusOptions = ORDER_STATUSES.map((status, index) => ({
    value: status.value,
    label: status.label,
    description: status.description,
    disabled: index < currentStageIndex,
  }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await ordersService.update(order.id, { paymentStatus, orderStatus });
      toast.success(`Order #${order.id} updated`);
      navigate(ROUTES.orders);
    } catch (error) {
      const serverErrors = pickServerErrors(error.fieldErrors, ['orderStatus', 'paymentStatus']);
      if (Object.keys(serverErrors).length > 0) setErrors(serverErrors);
      else toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        <RadioCardGroup
          name="paymentStatus"
          legend="Payment status"
          required
          value={paymentStatus}
          options={paymentStatusOptions}
          error={errors.paymentStatus}
          hint={
            isPaymentLocked
              ? 'This order is already paid, so payment status can no longer be changed back to unpaid.'
              : undefined
          }
          onChange={(value) => {
            if (isPaymentLocked && value === 'unpaid') return;
            setPaymentStatus(value);
            setErrors((current) => ({ ...current, paymentStatus: undefined }));
          }}
        />

        <RadioCardGroup
          name="orderStatus"
          legend="Order status"
          required
          value={orderStatus}
          options={orderStatusOptions}
          error={errors.orderStatus}
          hint={
            isFinalStage
              ? 'This order is already at its final stage, so its status can no longer be changed.'
              : 'An order can only move forward. Previous stages cannot be selected.'
          }
          onChange={(value) => {
            setOrderStatus(value);
            setErrors((current) => ({ ...current, orderStatus: undefined }));
          }}
        />
      </div>

      <div className="form-actions">
        <Button type="submit" loading={saving} disabled={!hasChanges}>
          Save changes
        </Button>
        <Link to={ROUTES.orders} className="btn btn--secondary btn--md">
          <span>Cancel</span>
        </Link>
      </div>
    </form>
  );
}

export default function OrderEditPage() {
  useDocumentTitle('Edit order');
  const { id } = useParams();
  const order = useRequest(() => ordersService.get(id), [id]);

  let content;
  if (order.loading && !order.data) {
    content = (
      <div className="state-message" style={{ color: 'var(--color-primary)' }}>
        <Spinner size={28} />
      </div>
    );
  } else if (order.error) {
    content = <ErrorState message={order.error.message} onRetry={order.reload} />;
  } else {
    content = (
      <>
        <div className="card__header">
          <div>
            <h2 className="card__title">Order #{order.data.id}</h2>
            <p className="card__subtitle">Current state of this order</p>
          </div>
          <div className="order-current">
            <OrderStatusBadge value={order.data.orderStatus} />
            <PaymentStatusBadge value={order.data.paymentStatus} />
          </div>
        </div>
        <OrderSummary order={order.data} />
        <hr className="order-divider" />
        <OrderEditForm order={order.data} />
      </>
    );
  }

  return (
    <div className="page">
      <PageHeader
        title="Edit Order"
        breadcrumbs={[{ label: 'Orders', to: ROUTES.orders }, { label: `Order #${id}` }, { label: 'Edit' }]}
      />
      <section className="card card--padded">{content}</section>
    </div>
  );
}
