export default function NotificationBadge({ count = 0 }) {
  if (!count || count <= 0) return null;
  const label = count > 99 ? '99+' : String(count);

  return (
    <span className="notification-badge" aria-label={`${count} unread notifications`}>
      {label}
    </span>
  );
}
