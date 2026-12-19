import { AlertTriangle, CheckCircle2, Info, Trash2, XCircle } from 'lucide-react';

const TYPE_META = {
  INFO: { Icon: Info, className: 'notification-item__icon--info' },
  SUCCESS: { Icon: CheckCircle2, className: 'notification-item__icon--success' },
  WARNING: { Icon: AlertTriangle, className: 'notification-item__icon--warning' },
  ERROR: { Icon: XCircle, className: 'notification-item__icon--error' },
};

export function formatNotificationTime(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function NotificationItem({
  notification,
  onClick,
  onDelete,
  compact = false,
}) {
  const meta = TYPE_META[notification.type] || TYPE_META.INFO;
  const { Icon } = meta;

  return (
    <div
      className={`notification-item ${!notification.isRead ? 'notification-item--unread' : ''} ${
        compact ? 'notification-item--compact' : ''
      }`}
    >
      <button
        type="button"
        className="notification-item__body"
        onClick={() => onClick?.(notification)}
      >
        <span className={`notification-item__icon ${meta.className}`}>
          <Icon size={16} />
        </span>

        <div className="notification-item__content">
          <div className="notification-item__header">
            <span className="notification-item__title">{notification.title}</span>
            {!notification.isRead && <span className="notification-item__dot" aria-hidden="true" />}
          </div>
          <p className="notification-item__message">{notification.message}</p>
          <div className="notification-item__meta">
            <span className="notification-item__category">{notification.category}</span>
            <span className="notification-item__time">
              {formatNotificationTime(notification.createdAt)}
            </span>
          </div>
        </div>
      </button>

      {onDelete && (
        <button
          type="button"
          className="notification-item__delete"
          aria-label={`Delete notification: ${notification.title}`}
          title="Delete notification"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(notification.id);
          }}
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}
