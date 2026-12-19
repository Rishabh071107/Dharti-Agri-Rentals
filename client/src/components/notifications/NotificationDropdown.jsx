import { BellOff, CheckCheck } from 'lucide-react';
import NotificationItem from './NotificationItem';

export default function NotificationDropdown({
  notifications = [],
  unreadCount = 0,
  loading = false,
  onItemClick,
  onMarkAllRead,
  onViewAll,
}) {
  return (
    <div className="notification-dropdown" role="dialog" aria-label="Notifications">
      <div className="notification-dropdown__header">
        <div>
          <span className="notification-dropdown__title">Notifications</span>
          {unreadCount > 0 && (
            <span className="notification-dropdown__count">{unreadCount} unread</span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            className="notification-dropdown__mark-all"
            onClick={onMarkAllRead}
          >
            <CheckCheck size={14} />
            Mark all read
          </button>
        )}
      </div>

      <div className="notification-dropdown__list">
        {loading && notifications.length === 0 ? (
          <div className="notification-dropdown__empty">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="notification-dropdown__empty">
            <BellOff size={20} className="text-muted" />
            <span>No notifications yet</span>
          </div>
        ) : (
          notifications.map((item) => (
            <NotificationItem
              key={item.id}
              notification={item}
              compact
              onClick={onItemClick}
            />
          ))
        )}
      </div>

      <div className="notification-dropdown__footer">
        <button type="button" className="notification-dropdown__view-all" onClick={onViewAll}>
          View all notifications
        </button>
      </div>
    </div>
  );
}
