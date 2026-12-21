import { Link } from 'react-router-dom';
import Icon from '@/components/ui/Icon';
import './StatCard.css';

/** One number on the dashboard. `to` makes the whole card a link. */
export default function StatCard({ icon, label, value, loading, to, hint }) {
  const content = (
    <>
      <span className="stat-card__icon">
        <Icon name={icon} size={22} />
      </span>
      <span className="stat-card__body">
        <span className="stat-card__label">{label}</span>
        {loading ? <span className="skeleton stat-card__skeleton" /> : <span className="stat-card__value">{value}</span>}
        {hint && <span className="stat-card__hint">{hint}</span>}
      </span>
    </>
  );

  return to ? (
    <Link to={to} className="stat-card stat-card--link card">
      {content}
    </Link>
  ) : (
    <div className="stat-card card">{content}</div>
  );
}
