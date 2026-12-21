import { useState } from 'react';
import CategoryFormModal from '@/components/categories/CategoryFormModal';
import PageHeader from '@/components/layout/PageHeader';
import Button from '@/components/ui/Button';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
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

  // formTarget: undefined = closed | null = creating | object = editing
  const [formTarget, setFormTarget] = useState(undefined);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (values) => {
    if (formTarget) {
      await categoriesService.update(formTarget.id, values);
      toast.success('Category updated');
    } else {
      await categoriesService.create(values);
      toast.success('Category created');
    }
    setFormTarget(undefined);
    categories.reload();
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await categoriesService.remove(categoryToDelete.id);
      toast.success(`"${categoryToDelete.name}" was deleted`);
      setCategoryToDelete(null);
      categories.reload();
    } catch (error) {
      // e.g. the backend refuses to delete a category that still has books
      toast.error(error.message);
      setCategoryToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { key: 'id', header: 'ID', width: 90, render: (category) => `#${category.id}` },
    { key: 'name', header: 'Name', render: (category) => <span className="table__strong">{category.name}</span> },
    {
      key: 'booksCount',
      header: 'Books',
      render: (category) => (category.booksCount === null ? '—' : category.booksCount),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      className: 'table__cell--sticky',
      render: (category) => (
        <span className="row-actions">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Icon name="edit" size={16} />}
            onClick={() => setFormTarget(category)}
            aria-label={`Edit ${category.name}`}
          >
            Edit
          </Button>
          <Button
            variant="danger-ghost"
            size="sm"
            leftIcon={<Icon name="trash" size={16} />}
            onClick={() => setCategoryToDelete(category)}
            aria-label={`Delete ${category.name}`}
          >
            Delete
          </Button>
        </span>
      ),
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Categories"
        subtitle="Organize the books into categories."
        breadcrumbs={[{ label: 'Categories' }]}
        actions={
          <Button leftIcon={<Icon name="plus" size={18} />} onClick={() => setFormTarget(null)}>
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
            <Button size="sm" onClick={() => setFormTarget(null)}>
              Add a category
            </Button>
          }
        />
      </section>

      <CategoryFormModal
        open={formTarget !== undefined}
        category={formTarget || null}
        onClose={() => setFormTarget(undefined)}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        open={Boolean(categoryToDelete)}
        title="Delete this category?"
        message={
          categoryToDelete
            ? `"${categoryToDelete.name}" will be permanently removed. A category that still contains books may not be deletable.`
            : ''
        }
        confirmLabel="Delete category"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setCategoryToDelete(null)}
      />
    </div>
  );
}
