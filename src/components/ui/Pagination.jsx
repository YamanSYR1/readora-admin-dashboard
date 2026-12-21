import { PAGE_SIZES } from '@/constants/app';
import { cx } from '@/utils/classNames';
import Icon from './Icon';
import Select from './Select';
import './Pagination.css';

/** [1, '…', 4, 5, 6, '…', 20] */
function buildPageList(page, lastPage) {
  if (lastPage <= 7) return Array.from({ length: lastPage }, (_, i) => i + 1);

  const pages = new Set([1, lastPage, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= lastPage).sort((a, b) => a - b);

  const result = [];
  sorted.forEach((p, index) => {
    if (index > 0 && p - sorted[index - 1] > 1) result.push('…');
    result.push(p);
  });
  return result;
}

export default function Pagination({ page, lastPage, total, perPage, onPageChange, onPerPageChange }) {
  if (!total) return null;

  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);

  return (
    <div className="pagination">
      <p className="pagination__summary">
        Showing {from} to {to} of {total} results
      </p>

      <div className="pagination__controls">
        <label className="pagination__size">
          <span>Per page</span>
          <Select
            value={String(perPage)}
            onChange={(event) => onPerPageChange(Number(event.target.value))}
            options={PAGE_SIZES.map((size) => ({ value: String(size), label: String(size) }))}
            aria-label="Rows per page"
          />
        </label>

        {lastPage > 1 && (
          <nav className="pagination__pages" aria-label="Pagination">
            <button
              type="button"
              className="pagination__btn"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              aria-label="Previous page"
            >
              <Icon name="chevronLeft" size={16} />
            </button>

            {buildPageList(page, lastPage).map((item, index) =>
              item === '…' ? (
                <span key={`gap-${index}`} className="pagination__gap">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  className={cx('pagination__btn', item === page && 'pagination__btn--active')}
                  onClick={() => onPageChange(item)}
                  aria-current={item === page ? 'page' : undefined}
                >
                  {item}
                </button>
              ),
            )}

            <button
              type="button"
              className="pagination__btn"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= lastPage}
              aria-label="Next page"
            >
              <Icon name="chevronRight" size={16} />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
