import { useState } from 'react';
import CategoryFormModal from '@/components/categories/CategoryFormModal';
import PageHeader from '@/components/layout/PageHeader';
import Button from '@/components/ui/Button';
import DataTable from '@/components/ui/DataTable';
import Icon from '@/components/ui/Icon';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useRequest } from '@/hooks/useRequest';
import { categoriesService } from '@/services';
import './CategoriesPage.css';

export default function CategoriesPage() {
  useDocumentTitle('Categories');
  const toast = useToast();
  const categories = useRequest(() => categoriesService.list(), []);

  const [formOpen, setFormOpen] = useState(false);

  const handleSave = async (values) => {
    await categoriesService.create(values);
    toast.success('Category created');
    setFormOpen(false);
    categories.reload();
  };

  const columns = [
    { key: 'id', header: 'ID', width: 90, render: (category) => `#${category.id}` },
    {
      key: 'name',
      header: 'Name',
      render: (category) => <span className="table__strong">{category.name}</span>,
    },
    {
      key: 'booksCount',
      header: 'Books',
      render: (category) => (category.booksCount == null ? '—' : category.booksCount),
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Categories"
        subtitle="Organize the books into categories."
        breadcrumbs={[{ label: 'Categories' }]}
        actions={
          <Button leftIcon={<Icon name="plus" size={18} />} onClick={() => setFormOpen(true)}>
            New category
          </Button>
        }
      />

      <section className="card categories-card">
        <DataTable
          columns={columns}
          rows={categories.data}
          loading={categories.loading}
          error={categories.error}
          onRetry={categories.reload}
          emptyTitle="No categories yet"
          emptyDescription="Create a category, then assign books to it."
          emptyAction={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              Add a category
            </Button>
          }
        />
      </section>

      <CategoryFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSave}
      />
    </div>
  );
}