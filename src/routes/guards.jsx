import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Spinner from '@/components/ui/Spinner';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
//ممنوع لليوزر العادي يفوت للداشبورد وبمنع الادمن من دخول صفحة تسجيل الدخول اذا كان مسجل

function FullScreenLoader() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', height: '100vh', color: 'var(--color-primary)' }}>
      <Spinner size={32} />
    </div>
  );
}

export function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'guest') return <Navigate to={ROUTES.login} replace state={{ from: location }} />;
  return <Outlet />;
}

export function GuestRoute() {
  const { status } = useAuth();

  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'authenticated') return <Navigate to={ROUTES.dashboard} replace />;
  return <Outlet />;
}
