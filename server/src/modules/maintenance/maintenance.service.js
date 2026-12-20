import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import * as notificationService from '../notifications/notification.service.js';
import {
  checkMachineryMaintenanceAvailability,
  syncMachineryMaintenanceStatus,
  validateAndSnapshotMachinery,
} from './machineryIntegration.service.js';

function toFixedMoney(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  return num.toFixed(2);
}

const ALLOWED_TRANSITIONS = {
  SCHEDULED: ['IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

function assertMaintenanceAccess(record, user) {
  if (!record) {
    throw new AppError('Maintenance record not found', 404);
  }

  if (user.role === 'MECHANIC' && record.assignedMechanicId !== user.id) {
    throw new AppError('You are not authorized to access this maintenance record', 403);
  }
}

export async function createMaintenance({ payload, user, ipAddress }) {
  const created = await prisma.$transaction(async (tx) => {
    const snapshot = await validateAndSnapshotMachinery(
      tx,
      payload.machineryId,
      payload.machineryName,
      payload.machineCode
    );

    if (payload.assignedMechanicId) {
      const mechanic = await tx.user.findUnique({
        where: { id: payload.assignedMechanicId },
        select: { id: true, role: true, isActive: true },
      });
      if (!mechanic || !mechanic.isActive || !['MECHANIC', 'MANAGER', 'OWNER'].includes(mechanic.role)) {
        throw new AppError('Assigned mechanic must be an active mechanic or staff user', 400);
      }
    }

    const status = payload.status || 'SCHEDULED';
    const created = await tx.maintenanceRecord.create({
      data: {
        machineryId: snapshot.machineryId,
        machineryNameSnapshot: snapshot.machineryNameSnapshot,
        machineCodeSnapshot: snapshot.machineCodeSnapshot,
        maintenanceType: payload.maintenanceType,
        description: payload.description,
        scheduledDate: payload.scheduledDate ? new Date(payload.scheduledDate) : null,
        nextServiceDate: payload.nextServiceDate ? new Date(payload.nextServiceDate) : null,
        startedAt: status === 'IN_PROGRESS' ? new Date() : null,
        cost: toFixedMoney(payload.cost),
        partsReplaced: payload.partsReplaced || null,
        serviceProvider: payload.serviceProvider || null,
        status,
        assignedMechanicId: payload.assignedMechanicId || null,
        performedBy: payload.performedBy || null,
        notes: payload.notes || null,
        createdById: user.id,
      },
      include: {
        assignedMechanic: { select: { id: true, name: true, role: true } },
        createdBy: { select: { id: true, name: true, role: true } },
      },
    });

    if (status === 'IN_PROGRESS') {
      await syncMachineryMaintenanceStatus(tx, created.machineryId, 'IN_PROGRESS');
    }

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'MAINTENANCE_CREATED',
        entityType: 'MaintenanceRecord',
        entityId: created.id,
        newValue: {
          machineryId: created.machineryId,
          maintenanceType: created.maintenanceType,
          status: created.status,
        },
        ipAddress: ipAddress || null,
      },
    });

    return created;
  });

  await notificationService.safeNotify(async () => {
    await notificationService.notifyRole(['OWNER', 'MANAGER'], {
      title: 'Maintenance scheduled',
      message: `${created.maintenanceType} maintenance logged for ${created.machineryNameSnapshot} (${created.machineCodeSnapshot}).`,
      type: 'WARNING',
      category: 'MAINTENANCE',
      actionUrl: '/manager/maintenance',
      dedupeKey: `maint-created-staff:${created.id}`,
    });
    if (created.assignedMechanicId) {
      await notificationService.createNotification({
        userId: created.assignedMechanicId,
        title: 'Maintenance assigned',
        message: `You have been assigned maintenance for ${created.machineryNameSnapshot} (${created.machineCodeSnapshot}).`,
        type: 'INFO',
        category: 'MAINTENANCE',
        actionUrl: '/mechanic/dashboard',
        dedupeKey: `maint-assigned-mech:${created.id}`,
      });
    }
  });

  return created;
}

export async function listMaintenance({ user, query }) {
  const { page, limit, skip } = parsePagination(query);
  const andConditions = [];

  if (user.role === 'MECHANIC') {
    andConditions.push({ assignedMechanicId: user.id });
  }
  if (query.status) {
    andConditions.push({ status: query.status });
  }
  if (query.machineryId) {
    andConditions.push({ machineryId: query.machineryId });
  }
  if (query.maintenanceType) {
    andConditions.push({
      maintenanceType: { contains: query.maintenanceType, mode: 'insensitive' },
    });
  }
  if (query.fromDate || query.toDate) {
    const dateFilter = {};
    if (query.fromDate) dateFilter.gte = new Date(query.fromDate);
    if (query.toDate) {
      const end = new Date(query.toDate);
      end.setHours(23, 59, 59, 999);
      dateFilter.lte = end;
    }
    andConditions.push({ createdAt: dateFilter });
  }
  if (query.search) {
    andConditions.push({
      OR: [
        { machineryNameSnapshot: { contains: query.search, mode: 'insensitive' } },
        { machineCodeSnapshot: { contains: query.search, mode: 'insensitive' } },
        { maintenanceType: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { serviceProvider: { contains: query.search, mode: 'insensitive' } },
      ],
    });
  }

  const where = andConditions.length > 0 ? { AND: andConditions } : {};
  const orderBy = { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' };

  const [records, total] = await Promise.all([
    prisma.maintenanceRecord.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        assignedMechanic: { select: { id: true, name: true, role: true } },
        createdBy: { select: { id: true, name: true, role: true } },
      },
    }),
    prisma.maintenanceRecord.count({ where }),
  ]);

  return {
    records,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getMaintenanceById({ id, user }) {
  const record = await prisma.maintenanceRecord.findUnique({
    where: { id },
    include: {
      assignedMechanic: { select: { id: true, name: true, role: true } },
      createdBy: { select: { id: true, name: true, role: true } },
    },
  });

  assertMaintenanceAccess(record, user);
  return record;
}

export async function getMachineryMaintenanceHistory({ machineryId }) {
  const [records, availability] = await Promise.all([
    prisma.maintenanceRecord.findMany({
      where: { machineryId },
      orderBy: { createdAt: 'desc' },
      include: {
        assignedMechanic: { select: { id: true, name: true, role: true } },
      },
    }),
    checkMachineryMaintenanceAvailability(machineryId),
  ]);

  return {
    machineryId,
    availability,
    records,
  };
}

export async function getUpcomingMaintenance({ user }) {
  const now = new Date();
  const baseWhere = user.role === 'MECHANIC' ? { assignedMechanicId: user.id } : {};

  const [scheduled, serviceDue] = await Promise.all([
    prisma.maintenanceRecord.findMany({
      where: {
        ...baseWhere,
        status: { in: ['SCHEDULED', 'IN_PROGRESS'] },
      },
      orderBy: [{ scheduledDate: 'asc' }, { createdAt: 'asc' }],
      include: {
        assignedMechanic: { select: { id: true, name: true, role: true } },
      },
    }),
    prisma.maintenanceRecord.findMany({
      where: {
        ...baseWhere,
        status: 'COMPLETED',
        nextServiceDate: { not: null },
      },
      orderBy: { nextServiceDate: 'asc' },
      take: 25,
    }),
  ]);

  const overdue = scheduled.filter(
    (r) => r.status === 'SCHEDULED' && r.scheduledDate && new Date(r.scheduledDate) < now
  );

  return {
    scheduled,
    overdue,
    serviceDue,
  };
}

export async function getMaintenanceSummary({ user }) {
  const baseWhere = user.role === 'MECHANIC' ? { assignedMechanicId: user.id } : {};
  const now = new Date();

  const [totalCount, inProgressCount, scheduledCount, completedCount, overdueCount, costAgg] = await Promise.all([
    prisma.maintenanceRecord.count({ where: baseWhere }),
    prisma.maintenanceRecord.count({ where: { ...baseWhere, status: 'IN_PROGRESS' } }),
    prisma.maintenanceRecord.count({ where: { ...baseWhere, status: 'SCHEDULED' } }),
    prisma.maintenanceRecord.count({ where: { ...baseWhere, status: 'COMPLETED' } }),
    prisma.maintenanceRecord.count({
      where: {
        ...baseWhere,
        status: 'SCHEDULED',
        scheduledDate: { lt: now },
      },
    }),
    prisma.maintenanceRecord.aggregate({
      where: { ...baseWhere, status: { not: 'CANCELLED' } },
      _sum: { cost: true },
    }),
  ]);

  return {
    totalRecords: totalCount,
    inProgress: inProgressCount,
    scheduled: scheduledCount,
    completed: completedCount,
    overdue: overdueCount,
    totalCost: toFixedMoney(costAgg._sum.cost || 0) || '0.00',
  };
}

export async function listMechanics() {
  return prisma.user.findMany({
    where: {
      role: 'MECHANIC',
      isActive: true,
    },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  });
}

export async function updateMaintenance({ id, payload, user, ipAddress }) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.maintenanceRecord.findUnique({ where: { id } });
    assertMaintenanceAccess(existing, user);

    if (payload.status && payload.status !== existing.status) {
      const allowed = ALLOWED_TRANSITIONS[existing.status] || [];
      if (!allowed.includes(payload.status)) {
        throw new AppError(
          `Invalid maintenance status transition from ${existing.status} to ${payload.status}`,
          409
        );
      }
    }

    if (['COMPLETED', 'CANCELLED'].includes(existing.status) && payload.status === undefined) {
      throw new AppError('Completed or cancelled maintenance records cannot be modified', 409);
    }

    const nextStatus = payload.status || existing.status;

    const updated = await tx.maintenanceRecord.update({
      where: { id },
      data: {
        maintenanceType: payload.maintenanceType ?? existing.maintenanceType,
        description: payload.description ?? existing.description,
        scheduledDate:
          payload.scheduledDate === undefined
            ? existing.scheduledDate
            : payload.scheduledDate
              ? new Date(payload.scheduledDate)
              : null,
        nextServiceDate:
          payload.nextServiceDate === undefined
            ? existing.nextServiceDate
            : payload.nextServiceDate
              ? new Date(payload.nextServiceDate)
              : null,
        cost: payload.cost === undefined ? existing.cost : toFixedMoney(payload.cost),
        partsReplaced:
          payload.partsReplaced === undefined ? existing.partsReplaced : payload.partsReplaced,
        serviceProvider:
          payload.serviceProvider === undefined ? existing.serviceProvider : payload.serviceProvider,
        assignedMechanicId:
          payload.assignedMechanicId === undefined
            ? existing.assignedMechanicId
            : payload.assignedMechanicId,
        performedBy:
          payload.performedBy === undefined ? existing.performedBy : payload.performedBy,
        notes: payload.notes === undefined ? existing.notes : payload.notes,
        status: nextStatus,
        startedAt:
          nextStatus === 'IN_PROGRESS' && !existing.startedAt ? new Date() : existing.startedAt,
        completedAt:
          nextStatus === 'COMPLETED' && !existing.completedAt ? new Date() : existing.completedAt,
      },
      include: {
        assignedMechanic: { select: { id: true, name: true, role: true } },
        createdBy: { select: { id: true, name: true, role: true } },
      },
    });

    if (nextStatus !== existing.status) {
      await syncMachineryMaintenanceStatus(tx, updated.machineryId, nextStatus);
    }

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'MAINTENANCE_UPDATED',
        entityType: 'MaintenanceRecord',
        entityId: updated.id,
        oldValue: { status: existing.status },
        newValue: { status: updated.status },
        ipAddress: ipAddress || null,
      },
    });

    return updated;
  });

  await notificationService.safeNotify(async () => {
    await notificationService.notifyRole(['OWNER', 'MANAGER'], {
      title: 'Maintenance completed',
      message: `Maintenance completed for ${completed.machineryNameSnapshot} (${completed.machineCodeSnapshot}). Machine is available again.`,
      type: 'SUCCESS',
      category: 'MAINTENANCE',
      actionUrl: '/manager/maintenance',
      dedupeKey: `maint-completed:${completed.id}`,
    });
  });

  return completed;
}

export async function completeMaintenance({ id, payload, user, ipAddress }) {
  const completed = await prisma.$transaction(async (tx) => {
    const existing = await tx.maintenanceRecord.findUnique({ where: { id } });
    assertMaintenanceAccess(existing, user);

    if (existing.status === 'COMPLETED' || existing.status === 'CANCELLED') {
      throw new AppError(`Maintenance record is already ${existing.status}`, 409);
    }

    const updated = await tx.maintenanceRecord.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completedAt: payload.completedAt ? new Date(payload.completedAt) : new Date(),
        cost: payload.cost !== undefined ? toFixedMoney(payload.cost) : existing.cost,
        partsReplaced: payload.partsReplaced ?? existing.partsReplaced,
        serviceProvider: payload.serviceProvider ?? existing.serviceProvider,
        performedBy: payload.performedBy ?? existing.performedBy ?? user.name,
        nextServiceDate: payload.nextServiceDate
          ? new Date(payload.nextServiceDate)
          : existing.nextServiceDate,
        notes: payload.notes ?? existing.notes,
      },
      include: {
        assignedMechanic: { select: { id: true, name: true, role: true } },
        createdBy: { select: { id: true, name: true, role: true } },
      },
    });

    await syncMachineryMaintenanceStatus(tx, updated.machineryId, 'COMPLETED');

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'MAINTENANCE_COMPLETED',
        entityType: 'MaintenanceRecord',
        entityId: updated.id,
        oldValue: { status: existing.status },
        newValue: {
          status: 'COMPLETED',
          cost: updated.cost?.toString() || null,
          nextServiceDate: updated.nextServiceDate,
        },
        ipAddress: ipAddress || null,
      },
    });

    return updated;
  });

  await notificationService.safeNotify(async () => {
    await notificationService.notifyRole(['OWNER', 'MANAGER'], {
      title: 'Maintenance completed',
      message: `Maintenance completed for ${completed.machineryNameSnapshot} (${completed.machineCodeSnapshot}). Machine is available again.`,
      type: 'SUCCESS',
      category: 'MAINTENANCE',
      actionUrl: '/manager/maintenance',
      dedupeKey: `maint-completed:${completed.id}`,
    });
  });

  return completed;
}
