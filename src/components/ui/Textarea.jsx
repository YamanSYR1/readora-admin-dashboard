import { cx } from '@/utils/classNames';
import './form.css';
//نص كبير متل وصف منتج
export default function Textarea({ id, error, disabled = false, className, ...rest }) {
  return (
    <div className={cx('control control--textarea', error && 'control--error', disabled && 'control--disabled', className)}>
      <textarea
        id={id}
        className="control__input control__input--textarea"
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error && id ? `${id}-error` : undefined}
        {...rest}
      />
    </div>
  );
}
