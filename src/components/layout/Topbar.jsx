import { Link } from 'react-router-dom';
import Icon from '@/components/ui/Icon';
import Logo from '@/components/ui/Logo';
import { ROUTES } from '@/constants/routes';
import NotificationsMenu from './NotificationsMenu';
import UserMenu from './UserMenu';
import './Topbar.css';

export default function Topbar({ onMenuClick }) {
  return (
    <header className="topbar">
      <button type="button" className="topbar__menu" onClick={onMenuClick} aria-label="Open navigation">
        <Icon name="menu" size={22} />
      </button>
      <Link to={ROUTES.dashboard} className="topbar__logo" aria-label="Readora dashboard">
        <Logo size={28} />
      </Link>
      <div className="topbar__spacer" />
      <NotificationsMenu />
      <UserMenu />
    </header>
  );
}