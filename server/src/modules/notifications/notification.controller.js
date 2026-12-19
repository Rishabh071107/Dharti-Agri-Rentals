import { sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import * as notificationService from './notification.service.js';

export async function list(req, res, next) {
  try {
    const query = req.validatedQuery || req.query;
    const { items, unreadCount, pagination } = await notificationService.listUserNotifications(
      req.user.id,
      query
    );
    return res.status(200).json({
      success: true,
      message: 'Notifications retrieved successfully',
      data: items,
      unreadCount,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function unreadCount(req, res, next) {
  try {
    const count = await notificationService.getUnreadCount(req.user.id);
    return sendSuccess(res, {
      message: 'Unread notification count retrieved',
      data: { unreadCount: count },
    });
  } catch (err) {
    return next(err);
  }
}

export async function markRead(req, res, next) {
  try {
    const notification = await notificationService.markAsRead(req.params.id, req.user.id);
    return sendSuccess(res, {
      message: 'Notification marked as read',
      data: { notification },
    });
  } catch (err) {
    return next(err);
  }
}

export async function markAllRead(req, res, next) {
  try {
    const updatedCount = await notificationService.markAllAsRead(req.user.id);
    return sendSuccess(res, {
      message: 'All notifications marked as read',
      data: { updatedCount },
    });
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await notificationService.deleteNotification(req.params.id, req.user.id);
    return sendSuccess(res, {
      message: 'Notification deleted successfully',
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteRead(req, res, next) {
  try {
    const deletedCount = await notificationService.deleteReadNotifications(req.user.id);
    return sendSuccess(res, {
      message: 'Read notifications deleted successfully',
      data: { deletedCount },
    });
  } catch (err) {
    return next(err);
  }
}
