import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Field from '@/components/ui/Field';
import Logo from '@/components/ui/Logo';
import PasswordInput from '@/components/ui/PasswordInput';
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

  const liveErrors = validateLogin(values);
  const loginFormatError = touched.email && values.email.trim() ? liveErrors.email : undefined;
  const passwordLengthError = touched.password && values.password ? liveErrors.password : undefined;

  const canSubmit = values.email.trim() !== '' && values.password !== '' && !submitting;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors((current) => ({ ...current, [name]: undefined, form: undefined }));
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
    try {//في حال واحد مو مسجل جرب يفوت برابط جوا الداشبورد برجعه لصفحة اللوغ ان وفي حال سجل بياخده ضغري لنفس المسار تبع الرابط
      await login({ email: values.email.trim(), password: values.password });
      navigate(location.state?.from?.pathname ?? ROUTES.dashboard, { replace: true });
    } catch (error) {
      const hasFieldErrors = error.fieldErrors && Object.keys(error.fieldErrors).length > 0;

      if (error.status === 403) {
        setErrors({
          form: 'Access denied, admin access only.',
        });
      } else if (error.status === 401 || error.status === 422) {
        setErrors({});
        setCredentialsError(true);
      } else if (hasFieldErrors) {
        setErrors(error.fieldErrors);
      } else {
        setErrors({ form: error.message || 'Unable to sign in right now. Please try again.' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login">
      <aside className="login__cover" aria-label="Readora library">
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

          <Field
            label="Email or Phone number"
            htmlFor="login-email"
            error={errors.email || loginFormatError}
          >
            <TextInput
              id="login-email"
              name="email"
              type="text"
              autoComplete="username"
              leftIcon="mail"
              placeholder="youremail@mail.com or 09XXXXXXXX"
              value={values.email}
              onChange={handleChange}
              error={Boolean(errors.email || loginFormatError || credentialsError)}
              autoFocus
            />
          </Field>

          <Field
            label="Password"
            htmlFor="login-password"
            error={
              errors.password ||
              passwordLengthError ||
              (credentialsError ? 'Invalid email/phone number or password' : undefined)
            }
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

          {errors.form && (
            <p className="login__form-error" role="alert">
              {errors.form}
            </p>
          )}
        </form>
      </main>
    </div>
  );
}