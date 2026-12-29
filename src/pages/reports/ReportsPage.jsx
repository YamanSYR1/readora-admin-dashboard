import { useState } from 'react';
import BookCover from '@/components/books/BookCover';
import PageHeader from '@/components/layout/PageHeader';
import OrdersTable from '@/components/orders/OrdersTable';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import Icon from '@/components/ui/Icon';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useRequest } from '@/hooks/useRequest';
import { reportsService } from '@/services';
import { cx } from '@/utils/classNames';
import './ReportsPage.css';

const REPORT_TABS = [
  { key: 'borrowed-books', label: 'Borrowed Books', icon: 'book' },
  { key: 'orders', label: 'Orders', icon: 'package' },
];

function toDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDefaultRange() {
  const today = new Date();
  const monthAgo = new Date();
  monthAgo.setDate(today.getDate() - 30);
  return { from: toDateInput(monthAgo), to: toDateInput(today) };
}

function DateRangeBar({ from, to, onFromChange, onToChange, invalidRange }) {
  const blockDatePicker = (event) => {
    if (event.key === 'F4' || event.key === ' ' || (event.altKey && event.key === 'ArrowDown')) {
      event.preventDefault();
    }
  };

  return (
    <div className="reports-filter">
      <label className="reports-date-field">
        <span className="reports-date-field__label">From</span>
        <span className={cx('control reports-date-control', invalidRange && 'control--error')}>
          <span className="control__icon">
            <Icon name="calendar" size={17} />
          </span>
          <input
            type="date"
            className="control__input"
            value={from}
            max={to || undefined}
            onKeyDown={blockDatePicker}
            onChange={(event) => onFromChange(event.target.value)}
          />
        </span>
      </label>

      <label className="reports-date-field">
        <span className="reports-date-field__label">To</span>
        <span className={cx('control reports-date-control', invalidRange && 'control--error')}>
          <span className="control__icon">
            <Icon name="calendar" size={17} />
          </span>
          <input
            type="date"
            className="control__input"
            value={to}
            min={from || undefined}
            onKeyDown={blockDatePicker}
            onChange={(event) => onToChange(event.target.value)}
          />
        </span>
      </label>

      {invalidRange && (
        <p className="reports-filter__error" role="alert">
          The &quot;From&quot; date cannot be after the &quot;To&quot; date.
        </p>
      )}
    </div>
  );
}

function BorrowedBooksReport({ from, to, invalidRange }) {
  const request = useRequest(
    () => (invalidRange ? Promise.resolve(null) : reportsService.borrowedBooks({ from, to })),
    [from, to, invalidRange],
  );

  const data = request.data;
  const books = data?.items || [];
  const totalBorrowed = data?.totalBorrowed ?? 0;
  const isFirstLoad = request.loading && !data;

  return (
    <>
      <div className="reports-summary">
        <div>
          <p className="reports-summary__eyebrow">Total borrowed books</p>
          {isFirstLoad ? (
            <span className="skeleton reports-summary__skeleton" />
          ) : (
            <h2 className="reports-summary__value">
              {totalBorrowed.toLocaleString()} <span>{totalBorrowed === 1 ? 'copy' : 'copies'}</span>
            </h2>
          )}
        </div>
        <span className="reports-summary__icon">
          <Icon name="book" size={24} />
        </span>
      </div>

      {request.error && !books.length ? (
        <ErrorState message={request.error.message} onRetry={request.reload} />
      ) : isFirstLoad ? (
        <div className="borrowed-books-grid" aria-label="Loading borrowed books">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="borrowed-book-card borrowed-book-card--skeleton" aria-hidden="true">
              <span className="borrowed-book-card__thumb-skeleton" />
              <div className="borrowed-book-card__body">
                <span className="skeleton" style={{ width: '48%' }} />
                <span className="skeleton" style={{ width: '78%' }} />
                <span className="skeleton" style={{ width: '40%' }} />
              </div>
            </div>
          ))}
        </div>
      ) : books.length === 0 ? (
        <EmptyState
          icon="book"
          title="No borrowed books in this period"
          description="Try selecting a wider date range."
        />
      ) : (
        <div className={cx('borrowed-books-grid', request.loading && 'reports-list--refreshing')}>
          {books.map((book) => (
            <article key={book.id} className="borrowed-book-card">
              <BookCover src={book.imageUrl} alt={`${book.name} cover`} width={74} />
              <div className="borrowed-book-card__body">
                <span className="borrowed-book-card__category">{book.categoryName || 'Uncategorized'}</span>
                <h3 className="borrowed-book-card__title">{book.name}</h3>
                <div className="borrowed-book-card__count">
                  <strong>{book.borrowedCount.toLocaleString()}</strong>
                  <span>{book.borrowedCount === 1 ? 'copy borrowed' : 'copies borrowed'}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function OrdersReport({ from, to, invalidRange }) {
  const request = useRequest(
    () => (invalidRange ? Promise.resolve(null) : reportsService.orders({ from, to })),
    [from, to, invalidRange],
  );

  const data = request.data;
  const totalOrders = data?.totalOrders ?? 0;
  const isFirstLoad = request.loading && !data;

  return (
    <>
      <div className="reports-summary">
        <div>
          <p className="reports-summary__eyebrow">Total orders</p>
          {isFirstLoad ? (
            <span className="skeleton reports-summary__skeleton" />
          ) : (
            <h2 className="reports-summary__value">
              {totalOrders.toLocaleString()} <span>{totalOrders === 1 ? 'order' : 'orders'}</span>
            </h2>
          )}
        </div>
        <span className="reports-summary__icon">
          <Icon name="package" size={24} />
        </span>
      </div>

      <OrdersTable
        showDate
        orders={data?.items}
        loading={request.loading}
        error={request.error}
        onRetry={request.reload}
        emptyTitle="No orders in this period"
        emptyDescription="Try selecting a different date range."
      />
    </>
  );
}

export default function ReportsPage() {
  useDocumentTitle('Reports');

  const [activeTab, setActiveTab] = useState('borrowed-books');
  const [range, setRange] = useState(getDefaultRange);

  const invalidRange = Boolean(range.from && range.to && range.from > range.to);

  return (
    <div className="page">
      <PageHeader
        title="Reports"
        subtitle="Track borrowed books and orders across any date range."
      />

      <div className="reports-tabs" role="tablist" aria-label="Report types">
        {REPORT_TABS.map((tab) => {
          const active = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              className={cx('reports-tabs__btn', active && 'reports-tabs__btn--active')}
              onClick={() => setActiveTab(tab.key)}
            >
              <Icon name={tab.icon} size={18} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <section className="card reports-card">
        <DateRangeBar
          from={range.from}
          to={range.to}
          invalidRange={invalidRange}
          onFromChange={(from) => setRange((prev) => ({ ...prev, from }))}
          onToChange={(to) => setRange((prev) => ({ ...prev, to }))}
        />

        {activeTab === 'borrowed-books' ? (
          <BorrowedBooksReport from={range.from} to={range.to} invalidRange={invalidRange} />
        ) : (
          <OrdersReport from={range.from} to={range.to} invalidRange={invalidRange} />
        )}
      </section>
    </div>
  );
}