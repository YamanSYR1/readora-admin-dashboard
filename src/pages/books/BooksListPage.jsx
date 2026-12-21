import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import BooksTable from '@/components/books/BooksTable';
import BookCover from '@/components/books/BookCover';
import Modal from '@/components/ui/Modal';
import PageHeader from '@/components/layout/PageHeader';
import Button, { buttonClass } from '@/components/ui/Button';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Icon from '@/components/ui/Icon';
import Pagination from '@/components/ui/Pagination';
import SearchInput from '@/components/ui/SearchInput';
import Select from '@/components/ui/Select';
import { BOOK_SEARCH_FIELDS, NUMERIC_SEARCH_FIELDS } from '@/constants/books';
import { DEFAULT_PAGE_SIZE } from '@/constants/app';
import { ROUTES } from '@/constants/routes';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useListParams } from '@/hooks/useListParams';
import { useRequest } from '@/hooks/useRequest';
import { booksService, categoriesService } from '@/services';
import { decimalOnly, digitsOnly } from '@/utils/inputFilters';
import { formatCurrency, formatDecimal } from '@/utils/format';
import './BooksListPage.css';

// Must be a constant outside the component (see useListParams)
const LIST_DEFAULTS = { page: 1, perPage: DEFAULT_PAGE_SIZE, search: '', searchBy: 'all', categoryId: '', stockStatus: '' };

async function loadBooks(params) {
  if (params.stockStatus !== 'out-of-stock') return booksService.list(params);

  // The stock alert must work even when the API does not expose a stock-status filter.
  const first = await booksService.list({ ...params, page: 1, perPage: 100 });
  const pageSize = first.perPage || 100;
  const remaining = await Promise.all(
    Array.from({ length: Math.max(0, first.lastPage - 1) }, (_, index) =>
      booksService.list({ ...params, page: index + 2, perPage: pageSize }),
    ),
  );
  const allBooks = [...first.items, ...remaining.flatMap((page) => page.items)];
  const unavailable = allBooks.filter((book) => Number(book.quantity) <= 0);
  const start = (params.page - 1) * params.perPage;
  return {
    items: unavailable.slice(start, start + params.perPage),
    total: unavailable.length,
    page: params.page,
    perPage: params.perPage,
    lastPage: Math.max(1, Math.ceil(unavailable.length / params.perPage)),
  };
}

const SEARCH_PLACEHOLDERS = {
  all: 'Search by name, author, category, quantity or ID...',
  name: 'Search by book name...',
  author: 'Search by author...',
  quantity: 'Exact quantity, e.g. 5',
  price: 'Price, e.g. 12.5',
  id: 'Exact book ID, e.g. 3',
};

export default function BooksListPage() {
  useDocumentTitle('Books');
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useListParams(LIST_DEFAULTS);

  const books = useRequest(
    () => loadBooks(params),
    [params.page, params.perPage, params.search, params.searchBy, params.categoryId, params.stockStatus],
  );
  const categories = useRequest(() => categoriesService.list(), []);

  const [bookToDelete, setBookToDelete] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const result = books.data;
  const isFiltered = Boolean(params.search || params.categoryId || params.stockStatus);

  const sanitizeSearch = (value) => {
    if (params.searchBy === 'price') return decimalOnly(value, 2);
    if (NUMERIC_SEARCH_FIELDS.includes(params.searchBy)) return digitsOnly(value);
    return value;
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await booksService.remove(bookToDelete.id);
      toast.success(`"${bookToDelete.name}" was deleted`);
      setBookToDelete(null);

      // Deleted the last row of a page > 1 -> go to the previous page
      const wasLastOnPage = result.items.length === 1 && params.page > 1;
      if (wasLastOnPage) setParams({ page: params.page - 1 });
      else books.reload();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  };

  const categoryOptions = (categories.data || []).map((category) => ({
    value: String(category.id),
    label: category.name,
  }));

  return (
    <div className="page">
      <PageHeader
        title="Books"
        subtitle="Manage the books available in the library."
        breadcrumbs={[{ label: 'Books', to: ROUTES.books }, { label: 'List' }]}
        actions={
          <Link to={ROUTES.bookCreate} className={buttonClass()}>
            <Icon name="plus" size={18} />
            <span>New book</span>
          </Link>
        }
      />

      <section className="card">
        <div className="toolbar">
          <div className="toolbar__select">
            <Select
              aria-label="Search by"
              value={params.searchBy}
              options={BOOK_SEARCH_FIELDS}
              onChange={(event) => setParams({ searchBy: event.target.value, search: '', page: 1 })}
            />
          </div>
          <div className="toolbar__grow">
            <SearchInput
              key={params.searchBy}
              value={params.search}
              placeholder={SEARCH_PLACEHOLDERS[params.searchBy]}
              sanitize={sanitizeSearch}
              onChange={(search) => setParams({ search, page: 1 })}
              aria-label="Search books"
            />
          </div>
          <div className="toolbar__select">
            <Select
              aria-label="Filter by category"
              value={params.categoryId}
              placeholder="All categories"
              options={categoryOptions}
              onChange={(event) => setParams({ categoryId: event.target.value, page: 1 })}
            />
          </div>
          {isFiltered && (
            <Button variant="ghost" size="sm" onClick={() => setParams({ search: '', categoryId: '', searchBy: 'all', stockStatus: '', page: 1 })}>
              Clear filters
            </Button>
          )}
        </div>

        {params.stockStatus === 'out-of-stock' && (
          <div className="books-stock-filter" role="status">
            <span>Showing books with zero available copies.</span>
            <Button variant="ghost" size="sm" onClick={() => setParams({ stockStatus: '', page: 1 })}>Show all books</Button>
          </div>
        )}

        <BooksTable
          books={result?.items}
          loading={books.loading}
          error={books.error}
          onRetry={books.reload}
          onSelect={setSelectedBook}
          isFiltered={isFiltered}
          emptyAction={
            !isFiltered && (
              <Link to={ROUTES.bookCreate} className={buttonClass({ size: 'sm' })}>
                <span>Add a book</span>
              </Link>
            )
          }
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

      <Modal
        open={Boolean(selectedBook)}
        title="Book details"
        onClose={() => setSelectedBook(null)}
        size="lg"
        footer={selectedBook && (
          <>
            <Button variant="danger-ghost" leftIcon={<Icon name="trash" size={16} />} onClick={() => { setBookToDelete(selectedBook); setSelectedBook(null); }}>Delete book</Button>
            <Button leftIcon={<Icon name="edit" size={16} />} onClick={() => navigate(ROUTES.bookEdit(selectedBook.id))}>Edit book</Button>
          </>
        )}
      >
        {selectedBook && (
          <div className="book-detail">
            <BookCover src={selectedBook.imageUrl} alt={`${selectedBook.name} cover`} width={150} />
            <div>
              <h3>{selectedBook.name}</h3>
              <p>by {selectedBook.author}</p>
              <div className="book-detail__facts">
                <div className="book-detail__fact"><span>Category</span><strong>{selectedBook.categoryName || 'Uncategorized'}</strong></div>
                <div className="book-detail__fact"><span>Price</span><strong>{formatCurrency(selectedBook.price)}</strong></div>
                <div className="book-detail__fact"><span>Quantity</span><strong>{selectedBook.quantity}</strong></div>
                <div className="book-detail__fact"><span>Evaluation</span><strong>{formatDecimal(selectedBook.evaluation)}</strong></div>
                <div className="book-detail__fact"><span>Book ID</span><strong>#{selectedBook.id}</strong></div>
              </div>
            </div>
            <p className="book-detail__description">{selectedBook.description || 'No description available.'}</p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(bookToDelete)}
        title="Delete this book?"
        message={
          bookToDelete
            ? `"${bookToDelete.name}" will be permanently removed from the library. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete book"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setBookToDelete(null)}
      />
    </div>
  );
}
