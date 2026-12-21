import { useEffect, useState } from 'react';
import Icon from '@/components/ui/Icon';
import './BookCover.css';

/** Book image with a graceful fallback when there is no image or it fails to load. */
export default function BookCover({ src, alt, width = 160 }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  return (
    <div className="book-cover" style={{ width, height: Math.round(width * 1.4) }}>
      {src && !failed ? (
        <img src={src} alt={alt} onError={() => setFailed(true)} />
      ) : (
        <div className="book-cover__fallback">
          <Icon name="image" size={28} />
          <span>No cover image</span>
        </div>
      )}
    </div>
  );
}
