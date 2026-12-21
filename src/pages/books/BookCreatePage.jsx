import { useNavigate } from 'react-router-dom';
import BookForm from '@/components/books/BookForm';
import PageHeader from '@/components/layout/PageHeader';
import { ROUTES } from '@/constants/routes';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { booksService } from '@/services';

export default function BookCreatePage() {
  useDocumentTitle('Create book');
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (values, { another }) => {
    await booksService.create(values);
    toast.success('Book created successfully');
    if (!another) navigate(ROUTES.books);
  };

  return (
    <div className="page">
      <PageHeader
        title="Create Book"
        breadcrumbs={[{ label: 'Books', to: ROUTES.books }, { label: 'Create' }]}
      />

      <section className="card card--padded">
        <BookForm submitLabel="Create" allowCreateAnother onSubmit={handleSubmit} />
      </section>
    </div>
  );
}
