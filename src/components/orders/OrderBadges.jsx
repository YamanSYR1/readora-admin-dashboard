import Badge from '@/components/ui/Badge';
import { findOption, getOptionLabel, ORDER_STATUSES, PAYMENT_STATUSES } from '@/constants/orders';

export function OrderStatusBadge({ value }) {
  return <Badge tone={findOption(ORDER_STATUSES, value)?.tone ?? 'neutral'}>{getOptionLabel(ORDER_STATUSES, value)}</Badge>;
}

export function PaymentStatusBadge({ value }) {
  return (
    <Badge tone={findOption(PAYMENT_STATUSES, value)?.tone ?? 'neutral'}>{getOptionLabel(PAYMENT_STATUSES, value)}</Badge>
  );
}
