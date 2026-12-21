import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '@/components/ui/Icon';
import Spinner from '@/components/ui/Spinner';
import { ROUTES } from '@/constants/routes';
import { notificationsService } from '@/services';
import { cx } from '@/utils/classNames';
import { formatRelativeTime } from '@/utils/format';
import './NotificationsMenu.css';

const POLL_INTERVAL_MS = 30000;

/** Bell icon button next to UserMenu. Lists incoming order notifications and links straight to order edit. */
export default function NotificationsMenu() {
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const unreadCount = items.filter((item) => !item.isRead).length;

  const fetchNotifications = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await notificationsService.list();
      setItems(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Could not load notifications.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Load on mount and poll periodically for new orders
  useEffect(() => {
    fetchNotifications();
    const timer = setInterval(() => fetchNotifications({ silent: true }), POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [fetchNotifications]);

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

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) fetchNotifications({ silent: items.length > 0 });
      return next;
    });
  };

  const handleOpenOrder = async (notification) => {
    if (!notification.isRead) {
      setItems((current) =>
        current.map((entry) => (entry.id === notification.id ? { ...entry, isRead: true } : entry)),
      );
      notificationsService.markAsRead(notification.id).catch(() => { });
    }
    setOpen(false);
    if (notification.orderId != null) {
      navigate(ROUTES.orderEdit(notification.orderId));
    } else {
      navigate(ROUTES.orders);
    }
  };

  const handleMarkAllRead = async () => {
    setItems((current) => current.map((entry) => ({ ...entry, isRead: true })));
    try {
      await notificationsService.markAllAsRead();
    } catch {
      fetchNotifications({ silent: true });
    }
  };

  return (
    <div className="notifications-menu" ref={containerRef}>
      <button
        type="button"
        className={cx('notifications-menu__trigger', open && 'notifications-menu__trigger--open')}
        onClick={handleToggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
      >
        <Icon name="bell" size={20} />
        {unreadCount > 0 && (
          <span className="notifications-menu__badge" aria-hidden="true">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="notifications-menu__panel" role="menu" aria-label="Notifications">
          <div className="notifications-menu__header">
            <div>
              <p className="notifications-menu__title">Notifications</p>
              <p className="notifications-menu__subtitle">
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button type="button" className="notifications-menu__mark-all" onClick={handleMarkAllRead}>
                Mark all read
              </button>
            )}
          </div>

          <div className="notifications-menu__list">
            {loading && items.length === 0 ? (
              <div className="notifications-menu__state">
                <Spinner size={22} />
              </div>
            ) : error && items.length === 0 ? (
              <div className="notifications-menu__state">
                <p>{error}</p>
              </div>
            ) : items.length === 0 ? (
              <div className="notifications-menu__state">
                <Icon name="bell" size={24} />
                <p>No notifications yet</p>
              </div>
            ) : (
              items.map((notification) => (
                <button
                  key={notification.id}
                  type="button"
                  role="menuitem"
                  className={cx('notifications-menu__item', !notification.isRead && 'notifications-menu__item--unread')}
                  onClick={() => handleOpenOrder(notification)}
                >
                  <span className="notifications-menu__icon">
                    <Icon name="package" size={18} />
                  </span>
                  <span className="notifications-menu__body">
                    <span className="notifications-menu__row">
                      <strong className="notifications-menu__item-title">{notification.title}</strong>
                      {!notification.isRead && <span className="notifications-menu__dot" aria-hidden="true" />}
                    </span>
                    <span className="notifications-menu__message">{notification.message}</span>
                    {notification.createdAt && (
                      <span className="notifications-menu__time">{formatRelativeTime(notification.createdAt)}</span>
                    )}
                  </span>
                  <span className="notifications-menu__arrow" title="Edit order">
                    <Icon name="arrowRight" size={16} />
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}