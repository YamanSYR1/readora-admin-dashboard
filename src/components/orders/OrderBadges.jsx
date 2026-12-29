import Badge from '@/components/ui/Badge';
import { findOption, getOptionLabel, ORDER_STATUSES, PAYMENT_STATUSES } from '@/constants/orders';
//توحيد شكل جدول الطلبيات متل يلي بالصفحة الرئيسية
export function OrderStatusBadge({ value }) {
  return <Badge tone={findOption(ORDER_STATUSES, value)?.tone ?? 'neutral'}>{getOptionLabel(ORDER_STATUSES, value)}</Badge>;
}

export function PaymentStatusBadge({ value }) {
  return (
    <Badge tone={findOption(PAYMENT_STATUSES, value)?.tone ?? 'neutral'}>{getOptionLabel(PAYMENT_STATUSES, value)}</Badge>
  );
}
