import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Spinner from '@/components/ui/Spinner';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';

function FullScreenLoader() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', height: '100vh', color: 'var(--color-primary)' }}>
      <Spinner size={32} />
    </div>
  );
}

// بس الادمن المسجل الدخول بيقدر يصل للصفحات يلي تحت الحارس، أما الزائر بيتحول لصفحة تسجيل الدخول
export function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'guest') return <Navigate to={ROUTES.login} replace state={{ from: location }} />;
  return <Outlet />;
}

// بس الزائر بيقدر يصل لصفحة تسجيل الدخول، أما الادمن المسجل الدخول بيتحول لصفحة لوحة التحكم
export function GuestRoute() {
  const { status } = useAuth();

  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'authenticated') return <Navigate to={ROUTES.dashboard} replace />;
  return <Outlet />;
}
