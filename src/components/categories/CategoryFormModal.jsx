import { useEffect, useState } from 'react';
import Button from '@/components/ui/Button';
import Field from '@/components/ui/Field';
import Modal from '@/components/ui/Modal';
import TextInput from '@/components/ui/TextInput';
import { useToast } from '@/context/ToastContext';
import { pickServerErrors, validateCategory } from '@/utils/validators';

export default function CategoryFormModal({ open, onClose, onSubmit }) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName('');
      setError('');
    }
  }, [open]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validateCategory({ name });
    if (validation.name) {
      setError(validation.name);
      return;
    }

    setSaving(true);
    try {
      await onSubmit({ name });
    } catch (err) {
      const serverErrors = pickServerErrors(err.fieldErrors, ['name']);
      if (serverErrors.name) setError(serverErrors.name);
      else toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title="New category"//اضافة صنف
      busy={saving}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="category-form" loading={saving}>
            Create
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={handleSubmit} noValidate>
        <Field label="Name" htmlFor="category-name" required error={error}>
          <TextInput
            id="category-name"
            value={name}
            maxLength={60}
            autoFocus
            placeholder="e.g. Science Fiction"
            error={error}
            onChange={(event) => {
              setName(event.target.value);
              setError('');
            }}
          />
        </Field>
      </form>
    </Modal>
  );
}