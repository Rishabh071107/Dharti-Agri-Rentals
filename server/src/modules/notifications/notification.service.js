import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';

function getClient(tx) {
  return tx || prisma;
}

export async function createNotification(
  {
    userId,
    title,
    message,
    type = 'INFO',
    category = 'SYSTEM',
    actionUrl = null,
    metadata = null,
    dedupeKey = null,
  },
  tx = prisma
) {
  if (!userId || !title || !message) return null;
  const db = getClient(tx);
  if (!db.notification) return null;

  const targetUser = await db.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });
  if (!targetUser) return null;

  if (db.notificationPreference) {
    const pref = await db.notificationPreference.findUnique({
      where: {
        userId_category: {
          userId,
          category,
        },
      },
      select: { inAppEnabled: true },
    });
    if (pref && pref.inAppEnabled === false) {
      return null;
    }
  }

  if (dedupeKey) {
    const existing = await db.notification.findFirst({
      where: { userId, dedupeKey },
      select: { id: true },
    });
    if (existing) return existing;
  }

  return db.notification.create({
    data: {
      userId,
      title: String(title).slice(0, 160),
      message: String(message).slice(0, 500),
      type,
      category,
      actionUrl,
      metadata: metadata ?? undefined,
      dedupeKey,
    },
  });
}

export async function createBulkNotifications(items = [], tx = prisma) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const results = [];
  for (const item of items) {
    const created = await createNotification(item, tx);
    if (created) results.push(created);
  }
  return results;
}

export async function notifyUsers(userIds = [], payload, tx = prisma) {
  const uniqueIds = Array.from(new Set((userIds || []).filter(Boolean)));
  if (uniqueIds.length === 0) return [];

  return createBulkNotifications(
    uniqueIds.map((userId) => ({
      ...payload,
      userId,
      dedupeKey: payload.dedupeKey ? `${payload.dedupeKey}:${userId}` : null,
    })),
    tx
  );
}

export async function notifyRole(roles, payload, tx = prisma) {
  const roleList = Array.isArray(roles) ? roles : [roles];
  const validRoles = roleList.filter(Boolean);
  if (validRoles.length === 0) return [];

  const db = getClient(tx);
  const users = await db.user.findMany({
    where: {
      role: { in: validRoles },
      isActive: true,
    },
    select: { id: true },
  });

  return notifyUsers(
    users.map((u) => u.id),
    payload,
    db
  );
}

/**
 * Safely runs a notification side-effect so notification failures never
 * break or roll back a completed business operation.
 */
export async function safeNotify(fn) {
  try {
    return await fn();
  } catch (err) {
    console.error('[NotificationService] Failed to dispatch notification:', err?.message || err);
    return null;
  }
}

export async function listUserNotifications(userId, query = {}) {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 15, maxLimit: 50 });
  const where = { userId };

  if (query.category) {
    where.category = query.category;
  }
  if (query.type) {
    where.type = query.type;
  }
  if (query.isRead === 'true') {
    where.isRead = true;
  } else if (query.isRead === 'false') {
    where.isRead = false;
  }

  const [items, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);

  return {
    items,
    unreadCount,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getUnreadCount(userId) {
  return prisma.notification.count({
    where: { userId, isRead: false },
  });
}

export async function markAsRead(id, userId) {
  const existing = await prisma.notification.findFirst({
    where: { id, userId },
  });

  if (!existing) {
    throw new AppError('Notification not found', 404);
  }

  if (existing.isRead) {
    return existing;
  }

  return prisma.notification.update({
    where: { id },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
}

export async function markAllAsRead(userId) {
  const result = await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
  return result.count;
}

export async function deleteNotification(id, userId) {
  const existing = await prisma.notification.findFirst({
    where: { id, userId },
  });

  if (!existing) {
    throw new AppError('Notification not found', 404);
  }

  await prisma.notification.delete({ where: { id } });
  return existing;
}

export async function deleteReadNotifications(userId) {
  const result = await prisma.notification.deleteMany({
    where: { userId, isRead: true },
  });
  return result.count;
}
