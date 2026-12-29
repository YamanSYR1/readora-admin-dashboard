import Icon from './Icon';
import './StateMessage.css';
//حالة لما ما يكون في بيانات
export default function EmptyState({ icon = 'search', title, description, action }) {
  return (
    <div className="state-message">
      <span className="state-message__icon">
        <Icon name={icon} size={24} />
      </span>
      <p className="state-message__title">{title}</p>
      {description && <p className="state-message__text">{description}</p>}
      {action}
    </div>
  );
}
