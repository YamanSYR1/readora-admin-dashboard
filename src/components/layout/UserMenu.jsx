import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from '@/components/ui/Avatar';
import Icon from '@/components/ui/Icon';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import './UserMenu.css';

/** Avatar button (top right). Opens a small menu: edit account page + sign out. */
export default function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  // Close on outside click or ESC
  useEffect(() => {
    if (!open) return undefined;

    const handleClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className="user-menu" ref={containerRef}>
      <button
        type="button"
        className="user-menu__trigger"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
      >
        <Avatar name={user?.name} size={40} />
      </button>

      {open && (
        <div className="user-menu__panel" role="menu">
          <div className="user-menu__identity">
            <Avatar name={user?.name} size={44} />
            <div className="user-menu__text">
              <p className="user-menu__name">{user?.name}</p>
              <p className="user-menu__email">{user?.email}</p>
            </div>
          </div>

          <Link to={ROUTES.profile} className="user-menu__item" role="menuitem" onClick={() => setOpen(false)}>
            <Icon name="user" size={18} />
            Edit account
          </Link>
          <button type="button" className="user-menu__item user-menu__item--danger" role="menuitem" onClick={logout}>
            <Icon name="logout" size={18} />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
