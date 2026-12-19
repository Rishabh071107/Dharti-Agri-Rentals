import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import useNotifications from '../../hooks/useNotifications';
import { resolveNotificationPath } from '../../utils/notificationNavigation';
import NotificationBadge from './NotificationBadge';
import NotificationDropdown from './NotificationDropdown';

export default function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const {
    notifications,
    unreadCount,
    loading,
    refresh,
    markAsRead,
    markAllAsRead,
  } = useNotifications({ limit: 8, enablePolling: true });

  useEffect(() => {
    function handleOutsideClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  async function handleItemClick(notification) {
    setOpen(false);
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }
    const target = resolveNotificationPath(notification.actionUrl, user?.role);
    navigate(target);
  }

  function handleViewAll() {
    setOpen(false);
    navigate('/notifications');
  }

  return (
    <div className="notification-bell-wrap" ref={wrapRef}>
      <button
        type="button"
        className="topbar__icon-btn notification-bell-btn"
        aria-label="Notifications"
        aria-expanded={open}
        title="Notifications"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) refresh({ silent: true });
        }}
      >
        <Bell size={18} />
        <NotificationBadge count={unreadCount} />
      </button>

      {open && (
        <NotificationDropdown
          notifications={notifications}
          unreadCount={unreadCount}
          loading={loading}
          onItemClick={handleItemClick}
          onMarkAllRead={markAllAsRead}
          onViewAll={handleViewAll}
        />
      )}
    </div>
  );
}
