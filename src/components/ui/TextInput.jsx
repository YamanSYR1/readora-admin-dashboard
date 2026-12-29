import { cx } from '@/utils/classNames';
import Icon from './Icon';
import './form.css';

//بيدعم ايقونة عاليسار وبادئة متل اشارة الدولار عالسعر وبضيف اشارة تنبيه لما يصير ايرور بالفيلد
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
