import { useState } from 'react';
import CategoryFormModal from '@/components/categories/CategoryFormModal';
import PageHeader from '@/components/layout/PageHeader';
import Button from '@/components/ui/Button';
import DataTable from '@/components/ui/DataTable';
import Icon from '@/components/ui/Icon';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useRequest } from '@/hooks/useRequest';
import { booksService, categoriesService } from '@/services';
import './CategoriesPage.css';

async function getAllBooks() {
  const first = await booksService.list({ page: 1, perPage: 100 });
  const pageSize = first.perPage || 100;
  const remaining = await Promise.all(
    Array.from({ length: Math.max(0, first.lastPage - 1) }, (_, index) =>
      booksService.list({ page: index + 2, perPage: pageSize }),
    ),
  );
  return [...first.items, ...remaining.flatMap((page) => page.items)];
}

async function loadCategoriesWithCounts() {
  const categories = await categoriesService.list();
  const needsCount = categories.some((category) => category.booksCount == null);
  if (!needsCount) return categories;

  try {
    const books = await getAllBooks();
    const countsById = new Map();
    const countsByName = new Map();

    books.forEach((book) => {
      if (book.categoryId != null) {
        const idKey = String(book.categoryId);
        countsById.set(idKey, (countsById.get(idKey) || 0) + 1);
      }
      const nameKey = String(book.categoryName ?? '').trim().toLowerCase();
      if (nameKey) {
        countsByName.set(nameKey, (countsByName.get(nameKey) || 0) + 1);
      }
    });

    return categories.map((category) => {
      if (category.booksCount != null) return category;
      const byId = countsById.get(String(category.id));
      if (byId !== undefined) return { ...category, booksCount: byId };
      const byName = countsByName.get(String(category.name ?? '').trim().toLowerCase());
      return { ...category, booksCount: byName ?? 0 };
    });
  } catch {
    return categories;
  }
}

export default function CategoriesPage() {
  useDocumentTitle('Categories');
  const toast = useToast();
  const categories = useRequest(loadCategoriesWithCounts, []);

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