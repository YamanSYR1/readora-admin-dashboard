import { useEffect, useMemo, useRef, useState } from 'react';
import { BOOK_LIMITS, IMAGE_TYPES } from '@/constants/books';
import { cx } from '@/utils/classNames';
import Button from './Button';
import Icon from './Icon';
import './form.css';

/**
 * Optional image picker (click or drag & drop) with preview.
 *  - file:        the newly chosen File (or null)
 *  - existingUrl: image that is already saved on the server (edit page)
 *  - onSelect(file) / onRemove() / onReject(message)
 */
export default function ImageUpload({ id, file, existingUrl, onSelect, onRemove, onReject, error }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : existingUrl || null), [file, existingUrl]);

  // Free the temporary browser URL created for the preview
  useEffect(
    () => () => {
      if (file && previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [file, previewUrl],
  );

  const handleFile = (candidate) => {
    if (!candidate) return;
    if (!IMAGE_TYPES.includes(candidate.type)) {
      onReject('Only JPG, PNG or WEBP images are allowed');
      return;
    }
    if (candidate.size > BOOK_LIMITS.imageMaxMb * 1024 * 1024) {
      onReject(`Image must be smaller than ${BOOK_LIMITS.imageMaxMb} MB`);
      return;
    }
    onSelect(candidate);
  };

  const handleInputChange = (event) => {
    handleFile(event.target.files && event.target.files[0]);
    event.target.value = ''; // allows choosing the same file again
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files && event.dataTransfer.files[0]);
  };

  return (
    <div
      className={cx('image-upload', dragging && 'image-upload--drag', error && 'image-upload--error')}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <div className="image-upload__preview">
        {previewUrl ? <img src={previewUrl} alt="Book cover preview" /> : <Icon name="image" size={26} />}
      </div>

      <div className="image-upload__body">
        <p className="image-upload__text">
          {previewUrl ? 'Drop another image to replace it' : 'Drag an image here or choose a file'}
          <br />
          JPG, PNG or WEBP · max {BOOK_LIMITS.imageMaxMb} MB
        </p>
        <div className="image-upload__actions">
          <Button size="sm" variant="secondary" leftIcon={<Icon name="upload" size={16} />} onClick={() => inputRef.current.click()}>
            {previewUrl ? 'Change image' : 'Choose image'}
          </Button>
          {previewUrl && (
            <Button size="sm" variant="danger-ghost" onClick={onRemove}>
              Remove
            </Button>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        id={id}
        className="image-upload__file"
        type="file"
        accept={IMAGE_TYPES.join(',')}
        onChange={handleInputChange}
      />
    </div>
  );
}
