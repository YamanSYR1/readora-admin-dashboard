import { cx } from '@/utils/classNames';
import './form.css';

/**
 * Radio buttons displayed as cards.
 * options: [{ value, label, description?, disabled? }]
 */
export default function RadioCardGroup({ name, legend, required = false, value, onChange, options, error, hint, disabled = false }) {
  return (
    <fieldset className="radio-group" disabled={disabled}>
      <legend className="radio-group__legend">
        {legend}
        {required && (
          <span className="field__req" aria-hidden="true">
            *
          </span>
        )}
      </legend>

      {options.map((option) => {
        const checked = option.value === value;
        const isDisabled = disabled || option.disabled;
        return (
          <label
            key={option.value}
            className={cx('radio-card', checked && 'radio-card--checked', isDisabled && 'radio-card--disabled')}
          >
            <input
              className="radio-card__input"
              type="radio"
              name={name}
              value={option.value}
              checked={checked}
              disabled={isDisabled}
              onChange={() => onChange(option.value)}
            />
            <span className="radio-card__dot" />
            <span>
              <span className="radio-card__label">{option.label}</span>
              {option.description && <span className="radio-card__description"> · {option.description}</span>}
            </span>
          </label>
        );
      })}

      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="field__hint">{hint}</p>
      ) : null}
    </fieldset>
  );
}
