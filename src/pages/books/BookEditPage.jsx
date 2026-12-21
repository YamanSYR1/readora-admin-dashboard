import { useNavigate, useParams } from 'react-router-dom';
import BookForm, { bookToFormValues } from '@/components/books/BookForm';
import PageHeader from '@/components/layout/PageHeader';
import ErrorState from '@/components/ui/ErrorState';
import Spinner from '@/components/ui/Spinner';
import { ROUTES } from '@/constants/routes';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useRequest } from '@/hooks/useRequest';
import { booksService } from '@/services';

export default function BookEditPage() {
  useDocumentTitle('Edit book');
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const book = useRequest(() => booksService.get(id), [id]);

  const handleSubmit = async (values) => {
    await booksService.update(id, values);
    toast.success('Book updated successfully');
    navigate(ROUTES.books);
  };

  let content;
  if (book.loading && !book.data) {
    content = (
      <div className="state-message" style={{ color: 'var(--color-primary)' }}>
        <Spinner size={28} />
      </div>
    );
  } else if (book.error) {
    content = <ErrorState message={book.error.message} onRetry={book.reload} />;
  } else {
    content = (
      <BookForm
        initialValues={bookToFormValues(book.data)}
        existingImageUrl={book.data.imageUrl}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
      />
    );
  }

  return (
    <div className="page">
      <PageHeader
        title="Edit Book"
        subtitle={book.data ? book.data.name : undefined}
        breadcrumbs={[{ label: 'Books', to: ROUTES.books }, { label: 'Edit' }]}
      />
      <section className="card card--padded">{content}</section>
    </div>
  );
}
