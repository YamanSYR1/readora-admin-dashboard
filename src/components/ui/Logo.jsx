import { APP_NAME } from '@/constants/app';
import { cx } from '@/utils/classNames';
import './Logo.css';

/** The logo lives in public/images/logo.svg (replace that file with the one from Figma). */
export default function Logo({ size = 32, showName = true, className }) {
  return (
    <span className={cx('logo', className)}>
      <img src="/images/logo.svg" alt={showName ? '' : APP_NAME} width={size} height={size} className="logo__mark" />
      {showName && <span className="logo__name">{APP_NAME}</span>}
    </span>
  );
}
