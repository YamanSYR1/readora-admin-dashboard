import { Link } from 'react-router-dom';
import Icon from '@/components/ui/Icon';
import './PageHeader.css';

/**
العنوان الرئيسي والعنوان الفرعي يلي باعلى كل صفحة
الزر اليميني يلي باعلى الصفحة متل زر كتاب جديد
 */
export default function PageHeader({ title, subtitle, breadcrumbs = [], actions }) {
  return (
    <header className="page-header">
      <div className="page-header__text">
        {breadcrumbs.length > 1 && (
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
