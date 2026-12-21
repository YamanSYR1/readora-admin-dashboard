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

/** Only logged-in admins can see the pages inside. Others are sent to /login. */
export function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'guest') return <Navigate to={ROUTES.login} replace state={{ from: location }} />;
  return <Outlet />;
}

/** The login page is only for visitors; a logged-in admin is sent to the dashboard. */
export function GuestRoute() {
  const { status } = useAuth();

  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'authenticated') return <Navigate to={ROUTES.dashboard} replace />;
  return <Outlet />;
}
