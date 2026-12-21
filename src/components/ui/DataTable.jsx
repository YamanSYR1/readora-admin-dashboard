import { cx } from '@/utils/classNames';
import EmptyState from './EmptyState';
import ErrorState from './ErrorState';
import './DataTable.css';

const SKELETON_ROWS = 5;

/**
 * Generic table.
 * columns: [{ key, header, render?(row), align?: 'left'|'right', width?, className? }]
 * Shows skeleton rows while loading, an error state with retry, or an empty state.
 */
export default function DataTable({
  columns,
  rows,
  rowKey = 'id',
  loading = false,
  error = null,
  onRetry,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  emptyAction,
}) {
  if (error && !rows?.length) return <ErrorState message={error.message} onRetry={onRetry} />;

  const isFirstLoad = loading && !rows?.length;
  if (!isFirstLoad && !loading && rows && rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <div className={cx('table-wrap', loading && !isFirstLoad && 'table-wrap--refreshing')}>
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cx(column.align === 'right' && 'table__cell--right', column.className)}
                style={column.width ? { width: column.width } : undefined}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isFirstLoad
            ? Array.from({ length: SKELETON_ROWS }, (_, index) => (
                <tr key={index} aria-hidden="true">
                  {columns.map((column) => (
                    <td key={column.key}>
                      <span className="skeleton" />
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row) => (
                <tr key={row[rowKey]}>
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cx(column.align === 'right' && 'table__cell--right', column.className)}
                    >
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
