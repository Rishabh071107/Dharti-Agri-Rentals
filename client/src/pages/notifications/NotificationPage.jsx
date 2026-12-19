import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BellOff, CheckCheck, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Badge, Button, Card, EmptyState, Loader, Pagination, Select } from '../../components/ui';
import NotificationItem from '../../components/notifications/NotificationItem';
import { useAuth } from '../../context/AuthContext';
import useNotifications from '../../hooks/useNotifications';
import { resolveNotificationPath } from '../../utils/notificationNavigation';

const READ_FILTER_OPTIONS = [
  { value: '', label: 'All Notifications' },
  { value: 'false', label: 'Unread Only' },
  { value: 'true', label: 'Read Only' },
];

const CATEGORY_OPTIONS = [
  { value: '', label: 'All Categories' },
  { value: 'BOOKING', label: 'Booking' },
  { value: 'SCHEDULING', label: 'Scheduling' },
  { value: 'JOB', label: 'Job Execution' },
  { value: 'INVOICE', label: 'Invoice' },
  { value: 'PAYMENT', label: 'Payment' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
  { value: 'FUEL', label: 'Fuel' },
  { value: 'PAYROLL', label: 'Payroll' },
  { value: 'SUBSIDY', label: 'Subsidy' },
  { value: 'SYSTEM', label: 'System' },
];

export default function NotificationPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [isReadFilter, setIsReadFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [actionError, setActionError] = useState('');

  const {
    notifications,
    unreadCount,
    pagination,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearRead,
  } = useNotifications({
    page,
    limit: 15,
    isRead: isReadFilter,
    category: categoryFilter,
    enablePolling: true,
  });

  async function handleNotificationClick(notification) {
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }
    const target = resolveNotificationPath(notification.actionUrl, user?.role);
    navigate(target);
  }

  async function handleMarkAllRead() {
    setActionError('');
    try {
      await markAllAsRead();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to mark all notifications as read.');
    }
  }

  async function handleClearRead() {
    setActionError('');
    try {
      await clearRead();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete read notifications.');
    }
  }

  async function handleDeleteOne(id) {
    setActionError('');
    try {
      await removeNotification(id);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete notification.');
    }
  }

  return (
    <DashboardLayout
      title="Notifications"
      subtitle={`Stay updated on operations, approvals, billing, and fleet alerts (${pagination.total || 0} total)`}
      actions={
        <div className="flex items-center gap-sm">
          <Button
            variant="secondary"
            size="sm"
            icon={CheckCheck}
            disabled={unreadCount === 0}
            onClick={handleMarkAllRead}
          >
            Mark All Read
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={Trash2}
            onClick={handleClearRead}
          >
            Clear Read
          </Button>
        </div>
      }
    >
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-md" style={{ marginBottom: '16px' }}>
          <div className="flex items-center gap-sm">
            <Badge variant="neutral">Total: {pagination.total || 0}</Badge>
            <Badge variant={unreadCount > 0 ? 'primary' : 'success'}>
              Unread: {unreadCount}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-sm">
            <div style={{ minWidth: '170px' }}>
              <Select
                aria-label="Filter by read status"
                value={isReadFilter}
                onChange={(e) => {
                  setIsReadFilter(e.target.value);
                  setPage(1);
                }}
                options={READ_FILTER_OPTIONS}
              />
            </div>
            <div style={{ minWidth: '180px' }}>
              <Select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                options={CATEGORY_OPTIONS}
              />
            </div>
          </div>
        </div>

        {(error || actionError) && (
          <div className="auth-alert-error" role="alert" style={{ marginBottom: '12px' }}>
            {error || actionError}
          </div>
        )}

        {loading && notifications.length === 0 ? (
          <Loader label="Loading notifications..." />
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={BellOff}
            title="No notifications found"
            description="You're all caught up! Try changing your filters or check back later."
          />
        ) : (
          <div
            style={{
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
            }}
          >
            {notifications.map((item) => (
              <NotificationItem
                key={item.id}
                notification={item}
                onClick={handleNotificationClick}
                onDelete={handleDeleteOne}
              />
            ))}
          </div>
        )}

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </Card>
    </DashboardLayout>
  );
}
