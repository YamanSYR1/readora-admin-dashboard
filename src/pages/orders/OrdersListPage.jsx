import OrdersTable from '@/components/orders/OrdersTable';
import PageHeader from '@/components/layout/PageHeader';
import Button from '@/components/ui/Button';
import Pagination from '@/components/ui/Pagination';
import SearchInput from '@/components/ui/SearchInput';
import Select from '@/components/ui/Select';
import { DEFAULT_PAGE_SIZE } from '@/constants/app';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '@/constants/orders';
import { ROUTES } from '@/constants/routes';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useListParams } from '@/hooks/useListParams';
import { useRequest } from '@/hooks/useRequest';
import { ordersService } from '@/services';
import './OrdersListPage.css';

const LIST_DEFAULTS = { page: 1, perPage: DEFAULT_PAGE_SIZE, search: '', orderStatus: '', paymentStatus: '' };

export default function OrdersListPage() {
  useDocumentTitle('Orders');
  const [params, setParams] = useListParams(LIST_DEFAULTS);

  const orders = useRequest(
    () => ordersService.list(params),
    [params.page, params.perPage, params.search, params.orderStatus, params.paymentStatus],
  );

  const result = orders.data;
  const isFiltered = Boolean(params.search || params.orderStatus || params.paymentStatus);

  return (
    <div className="page">
      <PageHeader
        title="Orders"
        subtitle="Follow the orders and update their payment and delivery status."
        breadcrumbs={[{ label: 'Orders', to: ROUTES.orders }, { label: 'List' }]}
      />

      <section className="card orders-card">
        <div className="toolbar">
          <div className="toolbar__grow">
            <SearchInput
              value={params.search}
              placeholder="Search by user name or order ID..."
              onChange={(search) => setParams({ search, page: 1 })}
              aria-label="Search orders"
            />
          </div>
          <div className="toolbar__select">
            <Select
              aria-label="Filter by order status"
              value={params.orderStatus}
              placeholder="All order statuses"
              options={ORDER_STATUSES}
              onChange={(event) => setParams({ orderStatus: event.target.value, page: 1 })}
            />
          </div>
          <div className="toolbar__select">
            <Select
              aria-label="Filter by payment status"
              value={params.paymentStatus}
              placeholder="All payments"
              options={PAYMENT_STATUSES}
              onChange={(event) => setParams({ paymentStatus: event.target.value, page: 1 })}
            />
          </div>
          {isFiltered && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setParams({ search: '', orderStatus: '', paymentStatus: '', page: 1 })}
            >
              Clear filters
            </Button>
          )}
        </div>

        <OrdersTable
          orders={result?.items}
          loading={orders.loading}
          error={orders.error}
          onRetry={orders.reload}
          emptyTitle={isFiltered ? 'No orders match your filters' : 'No orders yet'}
          emptyDescription={isFiltered ? 'Try different filters.' : 'New orders from the mobile app will appear here.'}
        />

        {result && (
          <Pagination
            page={result.page}
            lastPage={result.lastPage}
            total={result.total}
            perPage={result.perPage}
            onPageChange={(page) => setParams({ page })}
            onPerPageChange={(perPage) => setParams({ perPage, page: 1 })}
          />
        )}
      </section>
    </div>
  );
}
