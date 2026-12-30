import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import ErrorState from '@/components/ui/ErrorState';
import Field from '@/components/ui/Field';
import Icon from '@/components/ui/Icon';
import Select from '@/components/ui/Select';
import Spinner from '@/components/ui/Spinner';
import Textarea from '@/components/ui/Textarea';
import TextInput from '@/components/ui/TextInput';
import { BOOK_LIMITS } from '@/constants/books';
import { ROUTES } from '@/constants/routes';
import { useToast } from '@/context/ToastContext';
import { useRequest } from '@/hooks/useRequest';
import { categoriesService } from '@/services';
import { decimalOnly, digitsOnly } from '@/utils/inputFilters';
import { pickServerErrors, validateBook } from '@/utils/validators';
import BookCover from './BookCover';

const EMPTY_VALUES = {
  name: '',
  author: '',
  quantity: '',
  price: '',
  description: '',
  categoryId: '',
  evaluation: '',
  image: '',
};
const FORM_KEYS = Object.keys(EMPTY_VALUES);

//بحول المعرفات الجاية من السيرفر لنصوص جاهزة
export function bookToFormValues(book) {
  return {
    name: book.name,
    author: book.author,
    quantity: String(book.quantity),
    price: String(book.price),
    description: book.description,
    categoryId: book.categoryId ? String(book.categoryId) : '',
    evaluation: String(book.evaluation),
    image: book.imageUrl ?? '',
  };
}
//نظام مشترك بصفحة الكتاب وتعديل كتاب
export default function BookForm({
  initialValues = EMPTY_VALUES,
  submitLabel,
  allowCreateAnother = false,
  onSubmit,
}) {
  const toast = useToast();
  const categories = useRequest(() => categoriesService.list(), []);

  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(null);

  const clearError = (name) => setErrors((current) => ({ ...current, [name]: undefined }));

  const setValue = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    clearError(name);
  };
  // فلاتر البحث
  const handleText = (event) => setValue(event.target.name, event.target.value);
  const handleQuantity = (event) => setValue('quantity', digitsOnly(event.target.value));
  const handleDecimal = (event) => setValue(event.target.name, decimalOnly(event.target.value, 2));

  const resetForm = () => {
    setValues(EMPTY_VALUES);
    setErrors({});
  };

  const submit = async (another) => {
    const validation = validateBook(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    const trimmedImage = values.image.trim();

    setSubmitting(another ? 'another' : 'default');
    try {
      await onSubmit(
        {
          ...values,
          image: trimmedImage,
          clearImage: Boolean(initialValues.image && !trimmedImage),
        },
        { another },
      );
      if (another) resetForm();
    } catch (error) {
      const serverErrors = pickServerErrors(error.fieldErrors, FORM_KEYS);
      if (!serverErrors.image && error.fieldErrors?.image_url) {
        serverErrors.image = error.fieldErrors.image_url;
      }
      if (Object.keys(serverErrors).length > 0) setErrors(serverErrors);
      else toast.error(error.message);
    } finally {
      setSubmitting(null);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submit(false);
  };

  const categoryOptions = (categories.data || []).map((category) => ({
    value: String(category.id),
    label: category.name,
  }));

  if (categories.loading && !categories.data) {
    return (
      <div className="state-message" style={{ color: 'var(--color-primary)' }}>
        <Spinner size={28} />
      </div>
    );
  }

  if (categories.error) {
    return <ErrorState message={categories.error.message} onRetry={categories.reload} />;
  }

  const hasNoCategories = categoryOptions.length === 0;
  const busy = submitting !== null;
  const previewUrl = values.image.trim();

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <Field label="Name" htmlFor="book-name" required error={errors.name}>
          <TextInput
            id="book-name"
            name="name"
            value={values.name}
            onChange={handleText}
            maxLength={BOOK_LIMITS.nameMax}
            placeholder="e.g. The Hobbit"
            error={errors.name}
          />
        </Field>

        <Field label="Author" htmlFor="book-author" required error={errors.author}>
          <TextInput
            id="book-author"
            name="author"
            value={values.author}
            onChange={handleText}
            maxLength={BOOK_LIMITS.authorMax}
            placeholder="e.g. J. R. R. Tolkien"
            error={errors.author}
          />
        </Field>

        <Field label="Quantity" htmlFor="book-quantity" required error={errors.quantity} hint="">
          <TextInput
            id="book-quantity"
            name="quantity"
            inputMode="numeric"
            value={values.quantity}
            onChange={handleQuantity}
            placeholder="0"
            error={errors.quantity}
          />
        </Field>

        <Field label="Price" htmlFor="book-price" required error={errors.price}>
          <TextInput
            id="book-price"
            name="price"
            inputMode="decimal"
            prefix="$"
            value={values.price}
            onChange={handleDecimal}
            placeholder="0.00"
            error={errors.price}
          />
        </Field>

        <Field label="Description" htmlFor="book-description" required error={errors.description}>
          <Textarea
            id="book-description"
            name="description"
            value={values.description}
            onChange={handleText}
            maxLength={BOOK_LIMITS.descriptionMax}
            placeholder="A short summary of the book"
            error={errors.description}
          />
        </Field>

        <Field
          label="Category"
          htmlFor="book-category"
          required
          error={errors.categoryId}
          hint={hasNoCategories ? undefined : ''}
        >
          <Select
            id="book-category"
            name="categoryId"
            value={values.categoryId}
            onChange={(event) => setValue('categoryId', event.target.value)}
            options={categoryOptions}
            placeholder="Select an option"
            error={errors.categoryId}
          />
          {hasNoCategories && (
            <p className="field__hint">
              No categories yet. <Link to={ROUTES.categories}>Create a category</Link> first.
            </p>
          )}
        </Field>

        <Field
          label="Evaluation"
          htmlFor="book-evaluation"
          required
          error={errors.evaluation}
          hint={`From ${BOOK_LIMITS.evaluationMin} to ${BOOK_LIMITS.evaluationMax}`}
        >
          <TextInput
            id="book-evaluation"
            name="evaluation"
            inputMode="decimal"
            value={values.evaluation}
            onChange={handleDecimal}
            placeholder="e.g. 4.5"
            error={errors.evaluation}
          />
        </Field>

        <Field
          label="Image URL"
          htmlFor="book-image"
          error={errors.image}
          hint=""
        >
          <TextInput
            id="book-image"
            name="image"
            type="url"
            leftIcon="image"
            value={values.image}
            onChange={handleText}
            placeholder="https://example.com/cover.jpg"
            error={errors.image}
            rightAddon={
              values.image ? (
                <button
                  type="button"
                  className="control__toggle"
                  onClick={() => setValue('image', '')}
                  aria-label="Clear image URL"
                >
                  <Icon name="x" size={16} />
                </button>
              ) : null
            }
          />
          {previewUrl && (
            <div className="image-url-preview">
              <BookCover src={previewUrl} alt={`${values.name || 'Book'} cover preview`} width={64} />
              <span className="image-url-preview__text">Live cover preview</span>
            </div>
          )}
        </Field>
      </div>

      <div className="form-actions">
        <Button type="submit" loading={submitting === 'default'} disabled={busy}>
          {submitLabel}
        </Button>
        {allowCreateAnother && (
          <Button variant="secondary" loading={submitting === 'another'} disabled={busy} onClick={() => submit(true)}>
            Create &amp; create another
          </Button>
        )}
        <Link to={ROUTES.books} className="btn btn--ghost btn--md" aria-disabled={busy}>
          <span>Cancel</span>
        </Link>
      </div>
    </form>
  );
}