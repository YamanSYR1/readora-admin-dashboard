import { cx } from '@/utils/classNames';
import Icon from './Icon';
import './form.css';

/**
 * Native <select> with the app's look.
 * options: [{ value, label }]   placeholder: text of the empty first option (optional)
 */
export default function Select({ id, options, placeholder, value, error, disabled = false, className, ...rest }) {
  const showPlaceholder = placeholder && (value === '' || value === undefined || value === null);

  return (
    <div className={cx('control control--select', error && 'control--error', disabled && 'control--disabled', className)}>
      <select
        id={id}
        className={cx('control__input', showPlaceholder && 'control__input--placeholder')}
        value={value ?? ''}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error && id ? `${id}-error` : undefined}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="control__chevron">
        <Icon name="chevronDown" size={18} />
      </span>
    </div>
  );
}
