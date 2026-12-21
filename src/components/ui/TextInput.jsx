import { cx } from '@/utils/classNames';
import Icon from './Icon';
import './form.css';

/**
 * Text input with optional left icon, text prefix (e.g. "$") and right addon.
 * Pass `error` (string) to show the red state used in the Figma error screen.
 */
export default function TextInput({
  id,
  leftIcon,
  prefix,
  rightAddon,
  error,
  disabled = false,
  className,
  ...rest
}) {
  return (
    <div className={cx('control', error && 'control--error', disabled && 'control--disabled', className)}>
      {leftIcon && (
        <span className="control__icon">
          <Icon name={leftIcon} size={18} />
        </span>
      )}
      {prefix && <span className="control__prefix">{prefix}</span>}
      <input
        id={id}
        className="control__input"
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error && id ? `${id}-error` : undefined}
        {...rest}
      />
      {rightAddon && <span className="control__addon">{rightAddon}</span>}
      {error && (
        <span className="control__error-badge">
          <Icon name="alert" size={18} />
        </span>
      )}
    </div>
  );
}
