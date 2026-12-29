import { cx } from '@/utils/classNames';
import Spinner from './Spinner';
import './Button.css';

//بحدد الكلاس يلي بدو يروح عليه الزر
export const buttonClass = ({ variant = 'primary', size = 'md', fullWidth = false, className } = {}) =>
  cx('btn', `btn--${variant}`, `btn--${size}`, fullWidth && 'btn--full', className);

//زر وانواعه
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  leftIcon = null,
  type = 'button',
  className,
  disabled,
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={buttonClass({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner size={16} /> : leftIcon}
      <span>{children}</span>
    </button>
  );
}
