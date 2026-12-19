import { useCallback, useEffect, useRef, useState } from 'react';
import {
  deleteNotification as deleteNotificationReq,
  deleteReadNotifications as deleteReadReq,
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../services/notificationService';

const POLL_INTERVAL_MS = 30000;

export default function useNotifications({
  page = 1,
  limit = 10,
  category = '',
  isRead = '',
  enablePolling = true,
} = {}) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pagination, setPagination] = useState({ page: 1, limit, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const inFlightRef = useRef(false);

  const fetchNotifications = useCallback(
    async ({ silent = false } = {}) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      if (!silent) setLoading(true);
      setError('');
      try {
        const res = await getNotifications({ page, limit, category, isRead });
        setNotifications(res.data || []);
        setUnreadCount(res.unreadCount ?? 0);
        setPagination(res.pagination || { page, limit, total: 0, totalPages: 1 });
      } catch (err) {
        if (!silent) {
          setError(err.response?.data?.message || 'Failed to load notifications.');
        }
      } finally {
        inFlightRef.current = false;
        if (!silent) setLoading(false);
      }
    },
    [page, limit, category, isRead]
  );

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    if (!enablePolling) return undefined;

    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchNotifications({ silent: true });
      }
    }, POLL_INTERVAL_MS);

    function handleFocus() {
      fetchNotifications({ silent: true });
    }

    function handleVisibility() {
      if (document.visibilityState === 'visible') {
        fetchNotifications({ silent: true });
      }
    }

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [enablePolling, fetchNotifications]);

  const markAsRead = useCallback(async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((item) =>
          item.id === id && !item.isRead
            ? { ...item, isRead: true, readAt: new Date().toISOString() }
            : item
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Ignore transient mark-read failure; next poll will reconcile
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    await markAllNotificationsAsRead();
    const nowIso = new Date().toISOString();
    setNotifications((prev) =>
      prev.map((item) => (item.isRead ? item : { ...item, isRead: true, readAt: nowIso }))
    );
    setUnreadCount(0);
  }, []);

  const removeNotification = useCallback(
    async (id) => {
      const target = notifications.find((n) => n.id === id);
      await deleteNotificationReq(id);
      setNotifications((prev) => prev.filter((item) => item.id !== id));
      if (target && !target.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
      setPagination((prev) => ({ ...prev, total: Math.max(0, (prev.total || 1) - 1) }));
    },
    [notifications]
  );

  const clearRead = useCallback(async () => {
    await deleteReadReq();
    setNotifications((prev) => prev.filter((item) => !item.isRead));
    await fetchNotifications({ silent: true });
  }, [fetchNotifications]);

  return {
    notifications,
    unreadCount,
    pagination,
    loading,
    error,
    refresh: fetchNotifications,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearRead,
  };
}
