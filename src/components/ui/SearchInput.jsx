import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import TextInput from './TextInput';

//بيحفظ النص محليا وبينتظر توقف الكتابة لمدة معينة بعدين ببلش بحث
export default function SearchInput({ value, onChange, placeholder = 'Search...', delay = 400, sanitize, ...rest }) {
  const [text, setText] = useState(value);
  const lastEmitted = useRef(value);

  // مزامنة مع الفلاتر
  useEffect(() => {
    if (value !== lastEmitted.current) {
      lastEmitted.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => {
    if (text === lastEmitted.current) return undefined;
    const timer = setTimeout(() => {
      lastEmitted.current = text;
      onChange(text);
    }, delay);
    return () => clearTimeout(timer);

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
