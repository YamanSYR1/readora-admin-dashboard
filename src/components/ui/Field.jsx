import { cx } from '@/utils/classNames';
import './form.css';

//بحط نجمة عالفيلد يلي اجباري وبحط تحت الفيلد الايرور
export default function Field({ label, htmlFor, required = false, error, hint, className, children }) {
  return (
    <div className={cx('field', className)}>
      {label && (
        <label className="field__label" htmlFor={htmlFor}>
          {label}
          {required && (
            <span className="field__req" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p className="field__error" id={htmlFor ? `${htmlFor}-error` : undefined} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="field__hint">{hint}</p>
      ) : null}
    </div>
  );
}
