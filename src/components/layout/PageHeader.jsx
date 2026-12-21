import { Link } from 'react-router-dom';
import Icon from '@/components/ui/Icon';
import './PageHeader.css';

/**
 * Title area at the top of every page.
 * breadcrumbs: [{ label, to? }]   actions: buttons shown on the right
 */
export default function PageHeader({ title, subtitle, breadcrumbs = [], actions }) {
  return (
    <header className="page-header">
      <div className="page-header__text">
        {breadcrumbs.length > 0 && (
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, index) => (
              <span key={crumb.label} className="breadcrumbs__item">
                {index > 0 && <Icon name="chevronRight" size={14} />}
                {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span>{crumb.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <h1 className="page-header__title">{title}</h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  );
}
