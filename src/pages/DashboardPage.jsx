import { Link } from 'react-router-dom';
import StatCard from '@/components/dashboard/StatCard';
import PageHeader from '@/components/layout/PageHeader';
import OrdersTable from '@/components/orders/OrdersTable';
import { buttonClass } from '@/components/ui/Button';
import Icon from '@/components/ui/Icon';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useRequest } from '@/hooks/useRequest';
import { booksService, categoriesService, ordersService } from '@/services';
import './DashboardPage.css';

const QUICK_ACTIONS = [
  { to: ROUTES.bookCreate, label: 'Add a book', icon: 'plus' },
  { to: ROUTES.categories, label: 'Manage categories', icon: 'tag' },
  { to: ROUTES.orders, label: 'View all orders', icon: 'package' },
];

async function getAllPages(listService) {
  const first = await listService({ page: 1, perPage: 100 });
  const pageSize = first.perPage || 100;
  const remaining = await Promise.all(
    Array.from({ length: Math.max(0, first.lastPage - 1) }, (_, index) =>
      listService({ page: index + 2, perPage: pageSize }),
    ),
  );
  return [...first.items, ...remaining.flatMap((page) => page.items)];
}

/** Dashboard metrics are calculated from the complete paginated collections. */
async function loadOverview() {
  const [books, categories, orders] = await Promise.all([
    getAllPages(booksService.list),
    categoriesService.list(),
    getAllPages(ordersService.list),
  ]);

  const borrowers = new Set(orders.map((order) => String(order.userName || '').trim()).filter(Boolean));
  const pendingTotal = orders.filter((order) => order.orderStatus === 'preparation').length;

  return {
    booksTotal: books.length,
    copiesTotal: books.reduce((total, book) => total + Math.max(0, Number(book.quantity) || 0), 0),
    outOfStockBooksTotal: books.filter((book) => Number(book.quantity) <= 0).length,
    categoriesTotal: categories.length,
    ordersTotal: orders.length,
    pendingTotal,
    borrowersTotal: borrowers.size,
    recentOrders: orders.slice(0, 5),
  };
}

export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const overview = useRequest(loadOverview, []);
  const data = overview.data;
  const loading = overview.loading && !data;

  return (
    <div className="page">
      <PageHeader title="Dashboard" subtitle={`Welcome back, ${user?.name ?? 'admin'} 👋`} />

      <div className="stats-grid">
        <Link to={ROUTES.books} className="library-inventory-card card">
          <span className="library-inventory-card__icon"><Icon name="book" size={23} /></span>
          <span className="library-inventory-card__metric">
            <span className="library-inventory-card__label">Book titles</span>
            {loading ? <span className="skeleton library-inventory-card__skeleton" /> : <strong>{data?.booksTotal?.toLocaleString()}</strong>}
          </span>
          <span className="library-inventory-card__divider" aria-hidden="true" />
          <span className="library-inventory-card__icon"><Icon name="package" size={23} /></span>
          <span className="library-inventory-card__metric">
            <span className="library-inventory-card__label">Total copies in stock</span>
            {loading ? <span className="skeleton library-inventory-card__skeleton" /> : <strong>{data?.copiesTotal?.toLocaleString()}</strong>}
            <span className="library-inventory-card__hint">Available library quantity</span>
          </span>
        </Link>
        <Link to={`${ROUTES.books}?searchBy=quantity&search=0`} className="stock-alert-card card">
          <span className="stock-alert-card__top">
            <span className="stock-alert-card__icon"><Icon name="alert" size={22} /></span>
            <span className="stock-alert-card__eyebrow">Inventory alert</span>
          </span>
          {loading ? <span className="skeleton stock-alert-card__skeleton" /> : <strong className="stock-alert-card__value">{data?.outOfStockBooksTotal?.toLocaleString()}</strong>}
          <span className="stock-alert-card__label">Books out of stock</span>
          <span className="stock-alert-card__hint">View unavailable books <Icon name="chevronRight" size={14} /></span>
        </Link>
        <StatCard icon="users" label="Active borrowers" value={data?.borrowersTotal} loading={loading} to={ROUTES.borrowers} hint="View borrowers by order count" />
        <StatCard icon="tag" label="Categories" value={data?.categoriesTotal} loading={loading} to={ROUTES.categories} />
        <StatCard icon="package" label="Total orders" value={data?.ordersTotal} loading={loading} to={ROUTES.orders} />
        <StatCard
          icon="clock"
          label="Awaiting preparation"
          value={data?.pendingTotal}
          loading={loading}
          to={`${ROUTES.orders}?orderStatus=preparation`}
        />
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="dashboard-section__header">
            <h2 className="card__title">Recent orders</h2>
            <Link to={ROUTES.orders} className={buttonClass({ variant: 'ghost', size: 'sm' })}>
              <span>View all</span>
            </Link>
          </div>
          <OrdersTable
            compact
            orders={data?.recentOrders}
            loading={overview.loading}
            error={overview.error}
            onRetry={overview.reload}
            emptyTitle="No orders yet"
            emptyDescription="New orders from the mobile app will appear here."
          />
        </section>

        <section className="card card--padded">
          <h2 className="card__title">Quick actions</h2>
          <p className="card__subtitle">Jump straight to common tasks.</p>
          <div className="quick-actions">
            {QUICK_ACTIONS.map((action) => (
              <Link key={action.to} to={action.to} className="quick-actions__item">
                <span className="quick-actions__icon">
                  <Icon name={action.icon} size={18} />
                </span>
                <span>{action.label}</span>
                <Icon name="chevronRight" size={16} className="quick-actions__arrow" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
