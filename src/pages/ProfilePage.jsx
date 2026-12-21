import { useState } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Field from '@/components/ui/Field';
import PasswordInput from '@/components/ui/PasswordInput';
import TextInput from '@/components/ui/TextInput';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { authService } from '@/services';
import { pickServerErrors, validatePassword, validateProfile } from '@/utils/validators';
import './ProfilePage.css';

const PASSWORD_KEYS = ['currentPassword', 'password', 'passwordConfirmation'];
const EMPTY_PASSWORD = { currentPassword: '', password: '', passwordConfirmation: '' };

/** Name + email form */
function ProfileForm() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ name: user?.name ?? '', email: user?.email ?? '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const hasChanges = values.name.trim() !== user?.name || values.email.trim() !== user?.email;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validateProfile(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSaving(true);
    try {
      const updated = await authService.updateProfile(values);
      setUser(updated);
      toast.success('Account updated');
    } catch (error) {
      const serverErrors = pickServerErrors(error.fieldErrors, ['name', 'email']);
      if (Object.keys(serverErrors).length > 0) setErrors(serverErrors);
      else toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card card--padded">
      <div className="card__header">
        <div>
          <h2 className="card__title">Account information</h2>
          <p className="card__subtitle">Your name and the email you use to sign in.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="profile__identity">
          <Avatar name={values.name || user?.name} size={64} />
          <div>
            <p className="profile__name">{user?.name}</p>
            <p className="text-muted">Administrator</p>
          </div>
        </div>

        <div className="form-grid">
          <Field label="Name" htmlFor="profile-name" required error={errors.name}>
            <TextInput
              id="profile-name"
              name="name"
              leftIcon="user"
              value={values.name}
              onChange={handleChange}
              error={errors.name}
            />
          </Field>
          <Field label="Email" htmlFor="profile-email" required error={errors.email}>
            <TextInput
              id="profile-email"
              name="email"
              type="email"
              leftIcon="mail"
              value={values.email}
              onChange={handleChange}
              error={errors.email}
            />
          </Field>
        </div>

        <div className="form-actions">
          <Button type="submit" loading={saving} disabled={!hasChanges}>
            Save changes
          </Button>
        </div>
      </form>
    </section>
  );
}

/** Change password form */
function PasswordForm() {
  const toast = useToast();
  const [values, setValues] = useState(EMPTY_PASSWORD);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validatePassword(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSaving(true);
    try {
      await authService.updatePassword(values);
      toast.success('Password changed');
      setValues(EMPTY_PASSWORD);
    } catch (error) {
      const serverErrors = pickServerErrors(error.fieldErrors, PASSWORD_KEYS);
      if (Object.keys(serverErrors).length > 0) setErrors(serverErrors);
      else toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card card--padded">
      <div className="card__header">
        <div>
          <h2 className="card__title">Change password</h2>
          <p className="card__subtitle">Use at least 8 characters.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <Field label="Current password" htmlFor="current-password" required error={errors.currentPassword} className="form-grid__full">
            <PasswordInput
              id="current-password"
              name="currentPassword"
              autoComplete="current-password"
              value={values.currentPassword}
              onChange={handleChange}
              error={errors.currentPassword}
            />
          </Field>
          <Field label="New password" htmlFor="new-password" required error={errors.password}>
            <PasswordInput
              id="new-password"
              name="password"
              autoComplete="new-password"
              value={values.password}
              onChange={handleChange}
              error={errors.password}
            />
          </Field>
          <Field label="Confirm new password" htmlFor="confirm-password" required error={errors.passwordConfirmation}>
            <PasswordInput
              id="confirm-password"
              name="passwordConfirmation"
              autoComplete="new-password"
              value={values.passwordConfirmation}
              onChange={handleChange}
              error={errors.passwordConfirmation}
            />
          </Field>
        </div>

        <div className="form-actions">
          <Button type="submit" loading={saving}>
            Update password
          </Button>
        </div>
      </form>
    </section>
  );
}

export default function ProfilePage() {
  useDocumentTitle('Edit account');

  return (
    <div className="page profile">
      <PageHeader
        title="Edit account"
        breadcrumbs={[{ label: 'Dashboard', to: ROUTES.dashboard }, { label: 'Account' }]}
      />
      <ProfileForm />
      <PasswordForm />
    </div>
  );
}
