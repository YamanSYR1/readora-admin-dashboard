import { Link } from 'react-router-dom';
import { buttonClass } from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { ROUTES } from '@/constants/routes';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');

  return (
    <div className="card">
      <EmptyState
        icon="alert"
        title="Page not found"
        description="The page you are looking for does not exist or was moved."
        action={
          <Link to={ROUTES.dashboard} className={buttonClass({ size: 'sm' })}>
            <span>Back to dashboard</span>
          </Link>
        }
      />
    </div>
  );
}
