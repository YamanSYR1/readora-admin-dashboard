import { cx } from '@/utils/classNames';
import './Badge.css';

//مؤشر ال 5 درجات لونية من تحذير لنجاح لفشل والخ
export default function Badge({ tone = 'neutral', children }) {
  return <span className={cx('badge', `badge--${tone}`)}>{children}</span>;
}
