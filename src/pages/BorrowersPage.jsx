import { Link } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { buttonClass } from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useRequest } from '@/hooks/useRequest';
import { ordersService } from '@/services';
import { getAllPages } from '@/utils/pagination';
import './BorrowersPage.css';

async function loadBorrowers() {
  const orders = await getAllPages(ordersService.list);
  const counts = new Map();

  orders.forEach((order) => {
    const name = String(order.userName || '').trim();
    if (!name) return;
    const key = order.userId != null ? `user:${order.userId}` : `name:${name.toLocaleLowerCase()}`;
    const current = counts.get(key) || { id: key, name, orders: 0 };
    current.orders += 1;
    counts.set(key, current);
  });

  return [...counts.values()].sort((a, b) => b.orders - a.orders || a.name.localeCompare(b.name));
}

export default function BorrowersPage() {
  useDocumentTitle('Active borrowers');
  const request = useRequest(loadBorrowers, []);
  const rows = request.data || [];
  const columns = [
    { key: 'rank', header: '#', width: '64px', render: (row) => row.rank },
    { key: 'name', header: 'Borrower', render: (row) => <span className="table__strong">{row.name}</span> },
    { key: 'orders', header: 'Total orders', align: 'right', render: (row) => <span className="borrowers-count">{row.orders}</span> },
  ];

  const indexedRows = rows.map((row, index) => ({ ...row, rank: index + 1 }));

  return (
    <div className="page">
      <PageHeader
        title="Active borrowers"
        subtitle="Borrowers ranked by the number of orders they have placed."
        actions={<Link to={ROUTES.dashboard} className={buttonClass({ variant: 'secondary', size: 'sm' })}>Back to dashboard</Link>}
      />
      <section className="card borrowers-card">
        <div className="borrowers-card__summary">
          <div>
            <p className="borrowers-card__eyebrow">Borrower leaderboard</p>
            <h2>{rows.length.toLocaleString()} <span>borrowers</span></h2>
          </div>
          <span className="borrowers-card__icon" aria-hidden="true">↗</span>
        </div>
        <DataTable
          columns={columns}
          rows={indexedRows}
          loading={request.loading}
          error={request.error}
          onRetry={request.reload}
          emptyTitle="No borrowers yet"
          emptyDescription="Customers will appear here after placing their first order."
        />
        <p className="borrowers-card__note">Only customers with at least one recorded order are included in this ranking.</p>
      </section>
    </div>
  );
}