import Button from './Button';
import Icon from './Icon';
import './StateMessage.css';

/** Shown when a request failed. Offers a retry button. */
export default function ErrorState({ message = 'Something went wrong while loading the data.', onRetry }) {
  return (
    <div className="state-message state-message--error">
      <span className="state-message__icon">
        <Icon name="alert" size={24} />
      </span>
      <p className="state-message__title">Could not load data</p>
      <p className="state-message__text">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
