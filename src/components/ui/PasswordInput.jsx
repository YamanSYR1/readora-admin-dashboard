import { useState } from 'react';
import Icon from './Icon';
import TextInput from './TextInput';

/** TextInput with the "eye" button that shows / hides the password. */
export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);

  return (
    <TextInput
      leftIcon="lock"
      {...props}
      type={visible ? 'text' : 'password'}
      rightAddon={
        <button
          type="button"
          className="control__toggle"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} size={18} />
        </button>
      }
    />
  );
}
