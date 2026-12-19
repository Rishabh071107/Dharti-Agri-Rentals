import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';

/**
 * Contract-compatible integration service for Developer A's Machinery model.
 * When Developer A's Machinery model is merged into schema.prisma, this service
 * validates machinery existence and synchronizes Machinery.status ('MAINTENANCE' / 'AVAILABLE').
 */
export function hasMachineryModel() {
  return typeof prisma.machinery?.findUnique === 'function';
}

export async function validateAndSnapshotMachinery(tx, machineryId, fallbackName, fallbackCode) {
  if (typeof tx.machinery?.findUnique === 'function') {
    const machine = await tx.machinery.findUnique({
      where: { id: machineryId },
      select: { id: true, name: true, machineCode: true, status: true },
    });

    if (machine) {
      return {
        machineryId: machine.id,
        machineryNameSnapshot: machine.name,
        machineCodeSnapshot: machine.machineCode || null,
      };
    }

    if (!fallbackName) {
      throw new AppError('Machinery not found', 404);
    }
  }

  return {
    machineryId,
    machineryNameSnapshot: fallbackName,
    machineCodeSnapshot: fallbackCode || null,
  };
}

export async function syncMachineryMaintenanceStatus(tx, machineryId, maintenanceStatus) {
  if (typeof tx.machinery?.update !== 'function' || typeof tx.machinery?.findUnique !== 'function') {
    return;
  }

  const existingMachine = await tx.machinery.findUnique({
    where: { id: machineryId },
    select: { id: true, status: true },
  });
  if (!existingMachine) {
    return;
  }

  if (maintenanceStatus === 'IN_PROGRESS') {
    await tx.machinery.update({
      where: { id: machineryId },
      data: { status: 'MAINTENANCE' },
    });
    return;
  }

  if (maintenanceStatus === 'COMPLETED' || maintenanceStatus === 'CANCELLED') {
    const otherActiveCount = await tx.maintenanceRecord.count({
      where: {
        machineryId,
        status: 'IN_PROGRESS',
      },
    });

    if (otherActiveCount === 0 && existingMachine.status === 'MAINTENANCE') {
      await tx.machinery.update({
        where: { id: machineryId },
        data: { status: 'AVAILABLE' },
      });
    }
  }
}

export async function checkMachineryMaintenanceAvailability(machineryId, { startDate, endDate } = {}) {
  const activeRecords = await prisma.maintenanceRecord.findMany({
    where: {
      machineryId,
      status: { in: ['IN_PROGRESS', 'SCHEDULED'] },
    },
    orderBy: { scheduledDate: 'asc' },
    select: {
      id: true,
      maintenanceType: true,
      status: true,
      scheduledDate: true,
      startedAt: true,
      description: true,
    },
  });

  const inProgressRecords = activeRecords.filter((r) => r.status === 'IN_PROGRESS');

  let conflictingScheduled = [];
  if (startDate && endDate) {
    const reqStart = new Date(startDate);
    const reqEnd = new Date(endDate);
    conflictingScheduled = activeRecords.filter((r) => {
      if (r.status !== 'SCHEDULED' || !r.scheduledDate) return false;
      const schedStart = new Date(r.scheduledDate);
      const schedEnd = new Date(schedStart.getTime() + 4 * 60 * 60 * 1000);
      return schedStart < reqEnd && schedEnd > reqStart;
    });
  }

  const isUnderMaintenance = inProgressRecords.length > 0 || conflictingScheduled.length > 0;

  return {
    machineryId,
    isUnderMaintenance,
    isAllocatable: !isUnderMaintenance,
    inProgressCount: inProgressRecords.length,
    scheduledCount: activeRecords.filter((r) => r.status === 'SCHEDULED').length,
    activeRecords,
  };
}
