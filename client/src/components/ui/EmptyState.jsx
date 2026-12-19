import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'There are no items to display right now.',
  action,
}) {
  return (
    <div className="empty-state">
      <Icon size={32} className="empty-state__icon" />
      <h3 className="empty-state__title">{title}</h3>
      <p className="empty-state__desc text-sm">{description}</p>
      {action}
    </div>
  );
}
