import { useEffect, useState } from 'react';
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
import { formatDate } from '@/utils/format';
import { digitsOnly } from '@/utils/inputFilters';
import { pickServerErrors, validatePassword, validateProfile } from '@/utils/validators';
import './ProfilePage.css';

const PASSWORD_KEYS = ['currentPassword', 'password', 'passwordConfirmation'];
const EMPTY_PASSWORD = { currentPassword: '', password: '', passwordConfirmation: '' };
const UNTOUCHED_PASSWORD = { currentPassword: false, password: false, passwordConfirmation: false };

/** Account info form: name + phone are editable; email + date of birth are read-only. */
function ProfileForm() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ name: user?.name ?? '', phone: user?.phone ?? '' });
  const [touched, setTouched] = useState({ name: false, phone: false });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Sync full profile from /showProfile on mount (ensures phone & date_of_birth are always loaded)
  useEffect(() => {
    let cancelled = false;

    authService
      .me()
      .then((profile) => {
        if (cancelled) return;
        setUser((current) => ({
          ...current,
          ...profile,
          role: profile.role || current?.role || '',
        }));
        setValues({ name: profile.name ?? '', phone: profile.phone ?? '' });
        setTouched({ name: false, phone: false });
      })
      .catch(() => { });

    return () => {
      cancelled = true;
    };
  }, [setUser]);

  const trimmedName = values.name.trim();
  const trimmedPhone = values.phone.trim();
  const nameChanged = trimmedName !== (user?.name ?? '');
  const phoneChanged = trimmedPhone !== (user?.phone ?? '');
  const hasChanges = nameChanged || phoneChanged;

  const liveErrors = validateProfile({
    ...(nameChanged ? { name: trimmedName } : {}),
    ...(phoneChanged ? { phone: trimmedPhone } : {}),
  });
  const nameError = errors.name || (touched.name && nameChanged ? liveErrors.name : undefined);
  const phoneError = errors.phone || (touched.phone && phoneChanged ? liveErrors.phone : undefined);

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextValue = name === 'phone' ? digitsOnly(value).slice(0, 10) : value;
    setValues((current) => ({ ...current, [name]: nextValue }));
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {};
    if (nameChanged) payload.name = trimmedName;
    if (phoneChanged) payload.phone = trimmedPhone;

    const validation = validateProfile(payload);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSaving(true);
    try {
      const updated = await authService.updateProfile(payload);
      setUser((current) => ({
        ...current,
        name: updated.name || trimmedName,
        phone: updated.phone || trimmedPhone,
        email: updated.email || current?.email || '',
        dateOfBirth: updated.dateOfBirth || current?.dateOfBirth || '',
        role: updated.role || current?.role || '',
      }));
      setValues({
        name: updated.name || trimmedName,
        phone: updated.phone || trimmedPhone,
      });
      setTouched({ name: false, phone: false });
      toast.success('Account updated');
    } catch (error) {
      const serverErrors = pickServerErrors(error.fieldErrors, ['name', 'phone']);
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
          <p className="card__subtitle">
            Update your name or phone number. Email and date of birth are read-only.
          </p>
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
          <Field label="Name" htmlFor="profile-name" required error={nameError}>
            <TextInput
              id="profile-name"
              name="name"
              leftIcon="user"
              value={values.name}
              onChange={handleChange}
              error={nameError}
            />
          </Field>

          <Field label="Phone number" htmlFor="profile-phone" required error={phoneError}>
            <TextInput
              id="profile-phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              leftIcon="phone"
              placeholder="09XXXXXXXX"
              value={values.phone}
              onChange={handleChange}
              error={phoneError}
            />
          </Field>

          <Field label="Email" htmlFor="profile-email" hint="Email cannot be changed.">
            <TextInput
              id="profile-email"
              name="email"
              type="email"
              leftIcon="mail"
              value={user?.email ?? ''}
              disabled
              readOnly
            />
          </Field>

          <Field label="Date of birth" htmlFor="profile-dob" hint="Date of birth cannot be changed.">
            <TextInput
              id="profile-dob"
              name="dateOfBirth"
              type="text"
              leftIcon="calendar"
              value={user?.dateOfBirth ? formatDate(user.dateOfBirth) : '—'}
              disabled
              readOnly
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

/** Change password form with live validation */
function PasswordForm() {
  const toast = useToast();
  const [values, setValues] = useState(EMPTY_PASSWORD);
  const [touched, setTouched] = useState(UNTOUCHED_PASSWORD);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const liveErrors = validatePassword(values);
  const currentPasswordError =
    errors.currentPassword || (touched.currentPassword ? liveErrors.currentPassword : undefined);
  const passwordError =
    errors.password || (touched.password ? liveErrors.password : undefined);
  const passwordConfirmationError =
    errors.passwordConfirmation ||
    (touched.passwordConfirmation ? liveErrors.passwordConfirmation : undefined);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors((current) => ({
      ...current,
      [name]: undefined,
      ...(name === 'currentPassword' ? { password: undefined } : {}),
      ...(name === 'password' ? { passwordConfirmation: undefined } : {}),
    }));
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
      setTouched(UNTOUCHED_PASSWORD);
      setErrors({});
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
          <Field
            label="Current password"
            htmlFor="current-password"
            required
            error={currentPasswordError}
            className="form-grid__full"
          >
            <PasswordInput
              id="current-password"
              name="currentPassword"
              autoComplete="current-password"
              value={values.currentPassword}
              onChange={handleChange}
              error={currentPasswordError}
            />
          </Field>
          <Field label="New password" htmlFor="new-password" required error={passwordError}>
            <PasswordInput
              id="new-password"
              name="password"
              autoComplete="new-password"
              value={values.password}
              onChange={handleChange}
              error={passwordError}
            />
          </Field>
          <Field
            label="Confirm new password"
            htmlFor="confirm-password"
            required
            error={passwordConfirmationError}
          >
            <PasswordInput
              id="confirm-password"
              name="passwordConfirmation"
              autoComplete="new-password"
              value={values.passwordConfirmation}
              onChange={handleChange}
              error={passwordConfirmationError}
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