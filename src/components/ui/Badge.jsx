import { cx } from '@/utils/classNames';
import './Badge.css';

/** tone: neutral | primary | success | warning | danger */
export default function Badge({ tone = 'neutral', children }) {
  return <span className={cx('badge', `badge--${tone}`)}>{children}</span>;
}
