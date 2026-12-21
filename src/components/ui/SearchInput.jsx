import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import TextInput from './TextInput';

/**
 * Search box that waits until the user stops typing before calling onChange.
 * `value` is the committed value (e.g. from the URL); typing is kept in local state.
 * `sanitize` optionally cleans the typed text (e.g. digits only).
 */
export default function SearchInput({ value, onChange, placeholder = 'Search...', delay = 400, sanitize, ...rest }) {
  const [text, setText] = useState(value);
  const lastEmitted = useRef(value);

  // The committed value changed from outside (reset button, back button...) -> show it
  useEffect(() => {
    if (value !== lastEmitted.current) {
      lastEmitted.current = value;
      setText(value);
    }
  }, [value]);

  // Debounce typing
  useEffect(() => {
    if (text === lastEmitted.current) return undefined;
    const timer = setTimeout(() => {
      lastEmitted.current = text;
      onChange(text);
    }, delay);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, delay]);

  const handleChange = (event) => {
    const next = sanitize ? sanitize(event.target.value) : event.target.value;
    setText(next);
  };

  const clear = () => {
    lastEmitted.current = '';
    setText('');
    onChange('');
  };

  return (
    <TextInput
      type="text"
      role="searchbox"
      leftIcon="search"
      value={text}
      onChange={handleChange}
      placeholder={placeholder}
      autoComplete="off"
      rightAddon={
        text ? (
          <button type="button" className="control__toggle" onClick={clear} aria-label="Clear search">
            <Icon name="x" size={16} />
          </button>
        ) : null
      }
      {...rest}
    />
  );
}
