import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Field from '@/components/ui/Field';
import Logo from '@/components/ui/Logo';
import PasswordInput from '@/components/ui/PasswordInput';
import Icon from '@/components/ui/Icon';
import TextInput from '@/components/ui/TextInput';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { validateLogin } from '@/utils/validators';
import './LoginPage.css';

export default function LoginPage() {
  useDocumentTitle('Sign in');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [credentialsError, setCredentialsError] = useState(false);

  const emailFormatError = touched.email && values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) ? 'Invalid email' : undefined;
  const passwordLengthError = touched.password && values.password.length > 0 && values.password.length <= 7 ? 'Password must be more than 7 characters' : undefined;

  // The submit action remains available for non-empty fields so validation can explain what is wrong.
  const canSubmit = values.email.trim() !== '' && values.password !== '' && !submitting;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setCredentialsError(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validation = validateLogin(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: values.email.trim(), password: values.password });
      navigate(location.state?.from?.pathname ?? ROUTES.dashboard, { replace: true });
    } catch (error) {
      const hasFieldErrors = error.fieldErrors && Object.keys(error.fieldErrors).length > 0;
      // Wrong credentials without field details are shown under the password field (like the Figma error screen)
      if (error.status === 401 || error.status === 422) {
        setErrors({});
        setCredentialsError(true);
      } else if (hasFieldErrors) {
        setErrors(error.fieldErrors);
      } else {
        setErrors({ form: error.message });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login">
      <aside
        className="login__cover"
        aria-label="Readora library"
        onContextMenu={(event) => { if (event.target === event.currentTarget) event.preventDefault(); }}
        onDragStart={(event) => event.preventDefault()}
      >
        <div className="login__cover-overlay">
          <p className="login__cover-text">Manage your library books and orders easily and quickly.</p>
        </div>
      </aside>

      <main className="login__panel">
        <form className="login__form" onSubmit={handleSubmit} noValidate>
          <Logo size={36} />

          <div className="login__intro">
            <h1 className="login__title">Welcome back!</h1>
            <p className="login__subtitle">Sign in to your admin account to manage the library.</p>
          </div>

          <Field label="Email" htmlFor="login-email" error={errors.email || emailFormatError}>
            <TextInput
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              leftIcon="mail"
              placeholder="youremail@mail.com"
              value={values.email}
              onChange={handleChange}
              error={Boolean(errors.email || emailFormatError || credentialsError)}
              autoFocus
            />
          </Field>

          <Field
            label="Password"
            htmlFor="login-password"
            error={errors.password || passwordLengthError || (credentialsError ? 'Invalid email or password' : undefined)}
          >
            <PasswordInput
              id="login-password"
              name="password"
              autoComplete="current-password"
              placeholder="Input your password"
              value={values.password}
              onChange={handleChange}
              error={Boolean(errors.password || passwordLengthError || credentialsError)}
            />
          </Field>

          <Button type="submit" fullWidth loading={submitting} disabled={!canSubmit}>
            Sign in
          </Button>

          {errors.form && <p className="login__form-error" role="alert">{errors.form}</p>}
        </form>
      </main>
    </div>
  );
}
