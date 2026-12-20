import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import * as notificationService from '../notifications/notification.service.js';
import { getOrCreateBusinessSettings } from '../settings/settings.service.js';
import { SAFE_USER_SELECT } from '../../middleware/auth.middleware.js';

export const DEFAULT_SHIFT_START_HOUR = 6; // 06:00
export const DEFAULT_SHIFT_END_HOUR = 20; // 20:00

/**
 * Critical overlap condition: existingStart < newEnd AND existingEnd > newStart
 */
export function intervalsOverlap(existingStart, existingEnd, newStart, newEnd) {
  return existingStart < newEnd && existingEnd > newStart;
}

export function withBuffer(start, end, bufferMinutes = 30) {
  const bufferMs = bufferMinutes * 60 * 1000;
  return {
    bufferedStart: new Date(start.getTime() - bufferMs),
    bufferedEnd: new Date(end.getTime() + bufferMs),
  };
}

export function buildShiftBounds(
  referenceDate,
  {
    shiftStartHour = DEFAULT_SHIFT_START_HOUR,
    shiftStartMinute = 0,
    shiftEndHour = DEFAULT_SHIFT_END_HOUR,
    shiftEndMinute = 0,
    tzOffsetMinutes = referenceDate.getTimezoneOffset(),
  } = {}
) {
  const wallDate = new Date(referenceDate.getTime() - tzOffsetMinutes * 60 * 1000);
  const year = wallDate.getUTCFullYear();
  const month = wallDate.getUTCMonth();
  const day = wallDate.getUTCDate();

  const shiftStart = new Date(
    Date.UTC(year, month, day, shiftStartHour, shiftStartMinute, 0, 0) +
      tzOffsetMinutes * 60 * 1000
  );
  const shiftEnd = new Date(
    Date.UTC(year, month, day, shiftEndHour, shiftEndMinute, 0, 0) +
      tzOffsetMinutes * 60 * 1000
  );

  return { shiftStart, shiftEnd };
}

export function isWithinOperatorShift(
  start,
  end,
  shiftStartHourOrOptions = DEFAULT_SHIFT_START_HOUR,
  shiftEndHour = DEFAULT_SHIFT_END_HOUR
) {
  if (!(start instanceof Date) || !(end instanceof Date)) return false;
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return false;
  if (end <= start) return false;

  const options =
    typeof shiftStartHourOrOptions === 'object' && shiftStartHourOrOptions !== null
      ? shiftStartHourOrOptions
      : { shiftStartHour: shiftStartHourOrOptions, shiftEndHour };

  const { shiftStart, shiftEnd } = buildShiftBounds(start, options);
  const isOutsideShift = start < shiftStart || end > shiftEnd;
  return !isOutsideShift;
}

const ALLOCATION_INCLUDE = {
  booking: {
    include: {
      farmer: { include: { user: { select: SAFE_USER_SELECT } } },
      field: true,
      machineryCategory: true,
    },
  },
  machinery: { include: { category: true } },
  operator: { include: { user: { select: SAFE_USER_SELECT } } },
  approvedBy: { select: SAFE_USER_SELECT },
};

function deriveWindowFromBooking(booking, queryStart, queryEnd) {
  if (queryStart && queryEnd) {
    return { start: new Date(queryStart), end: new Date(queryEnd) };
  }

  if (booking.preferredStartTime && booking.preferredEndTime) {
    return {
      start: new Date(booking.preferredStartTime),
      end: new Date(booking.preferredEndTime),
    };
  }

  const baseDate = new Date(booking.preferredDate);
  const start = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    8,
    0,
    0,
    0
  );
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  return { start, end };
}

export async function listOperators() {
  return prisma.operatorProfile.findMany({
    where: {
      isAvailable: true,
      user: { isActive: true },
    },
    include: {
      user: { select: SAFE_USER_SELECT },
    },
    orderBy: { employeeCode: 'asc' },
  });
}

export async function listSchedule(query = {}) {
  const where = { status: 'ACTIVE' };

  if (query.machineryId) where.machineryId = query.machineryId;
  if (query.operatorId) where.operatorId = query.operatorId;
  if (query.fromDate || query.toDate) {
    where.scheduledStart = {};
    if (query.fromDate) where.scheduledStart.gte = new Date(query.fromDate);
    if (query.toDate) where.scheduledStart.lte = new Date(query.toDate);
  }

  return prisma.scheduleAllocation.findMany({
    where,
    include: ALLOCATION_INCLUDE,
    orderBy: { scheduledStart: 'asc' },
  });
}

export async function getRecommendations(query) {
  const booking = await prisma.booking.findUnique({
    where: { id: query.bookingId },
    include: {
      farmer: { include: { user: { select: SAFE_USER_SELECT } } },
      field: true,
      machineryCategory: true,
    },
  });

  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.status !== 'APPROVED') {
    throw new AppError('Scheduling recommendations require an APPROVED booking', 409);
  }

  const { start, end } = deriveWindowFromBooking(
    booking,
    query.scheduledStart,
    query.scheduledEnd
  );

  if (end <= start) {
    throw new AppError('Scheduled end time must be after start time', 400);
  }

  const bufferMinutes = query.bufferMinutes ?? 30;
  const { bufferedStart, bufferedEnd } = withBuffer(start, end, bufferMinutes);

  const [machines, operators, overlappingAllocations] = await Promise.all([
    prisma.machinery.findMany({
      where: {
        categoryId: booking.machineryCategoryId,
        status: 'AVAILABLE',
      },
      include: { category: true },
      orderBy: { name: 'asc' },
    }),
    prisma.operatorProfile.findMany({
      where: {
        isAvailable: true,
        user: { isActive: true },
      },
      include: { user: { select: SAFE_USER_SELECT } },
      orderBy: { employeeCode: 'asc' },
    }),
    prisma.scheduleAllocation.findMany({
      where: {
        status: 'ACTIVE',
        scheduledStart: { lt: bufferedEnd },
        scheduledEnd: { gt: bufferedStart },
      },
    }),
  ]);

  const conflictWarnings = [];
  if (!isWithinOperatorShift(start, end, { tzOffsetMinutes: query.tzOffsetMinutes })) {
    conflictWarnings.push(
      `Requested window is outside standard operator shift hours (0${DEFAULT_SHIFT_START_HOUR}:00–${DEFAULT_SHIFT_END_HOUR}:00).`
    );
  }

  const busyMachineIds = new Set(overlappingAllocations.map((a) => a.machineryId));
  const busyOperatorIds = new Set(overlappingAllocations.map((a) => a.operatorId));

  const availableMachinery = machines.filter((m) => !busyMachineIds.has(m.id));
  const availableOperators = operators.filter((op) => !busyOperatorIds.has(op.id));

  if (availableMachinery.length === 0) {
    conflictWarnings.push('No available machinery found in this category for the requested window.');
  }
  if (availableOperators.length === 0) {
    conflictWarnings.push('No available operators found for the requested window.');
  }

  return {
    booking,
    window: {
      scheduledStart: start.toISOString(),
      scheduledEnd: end.toISOString(),
      bufferMinutes,
    },
    availableMachinery,
    availableOperators,
    conflictWarnings,
  };
}

export async function confirmAllocation(data, actor) {
  const start = new Date(data.scheduledStart);
  const end = new Date(data.scheduledEnd);

  if (!isWithinOperatorShift(start, end, { tzOffsetMinutes: data.tzOffsetMinutes })) {
    throw new AppError(
      `Schedule must be within operator shift hours (0${DEFAULT_SHIFT_START_HOUR}:00–${DEFAULT_SHIFT_END_HOUR}:00 on the same day)`,
      400
    );
  }

  const bizSettings = await getOrCreateBusinessSettings();
  const bufferMinutes = data.bufferMinutes ?? bizSettings?.defaultBufferMinutes ?? 30;
  const { bufferedStart, bufferedEnd } = withBuffer(start, end, bufferMinutes);

  const allocation = await prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({ where: { id: data.bookingId } });
    if (!booking) {
      throw new AppError('Booking not found', 404);
    }
    if (booking.status !== 'APPROVED') {
      throw new AppError(`Booking must be APPROVED before scheduling (current: ${booking.status})`, 409);
    }

    const existingAllocation = await tx.scheduleAllocation.findUnique({
      where: { bookingId: data.bookingId },
    });
    if (existingAllocation) {
      throw new AppError('This booking already has an allocation', 409);
    }

    const machinery = await tx.machinery.findUnique({ where: { id: data.machineryId } });
    if (!machinery) {
      throw new AppError('Machinery not found', 404);
    }
    if (machinery.status !== 'AVAILABLE') {
      throw new AppError(
        `Machinery ${machinery.name} cannot be allocated while status is ${machinery.status}`,
        409
      );
    }
    if (machinery.categoryId !== booking.machineryCategoryId) {
      throw new AppError('Selected machinery does not match booking category', 400);
    }

    const operator = await tx.operatorProfile.findUnique({
      where: { id: data.operatorId },
      include: { user: true },
    });
    if (!operator || !operator.isAvailable || !operator.user?.isActive) {
      throw new AppError('Selected operator is not active or available', 409);
    }

    const activeAllocations = await tx.scheduleAllocation.findMany({
      where: {
        status: 'ACTIVE',
        OR: [{ machineryId: data.machineryId }, { operatorId: data.operatorId }],
      },
    });

    for (const existing of activeAllocations) {
      const { bufferedStart: exStart, bufferedEnd: exEnd } = withBuffer(
        existing.scheduledStart,
        existing.scheduledEnd,
        existing.bufferMinutes
      );

      if (intervalsOverlap(exStart, exEnd, bufferedStart, bufferedEnd)) {
        if (existing.machineryId === data.machineryId) {
          throw new AppError(
            'Machinery has a conflicting allocation (including buffer time) in this window',
            409
          );
        }
        if (existing.operatorId === data.operatorId) {
          throw new AppError(
            'Operator has a conflicting assignment (including buffer time) in this window',
            409
          );
        }
      }
    }

    await tx.booking.update({
      where: { id: data.bookingId },
      data: { status: 'SCHEDULED' },
    });

    const created = await tx.scheduleAllocation.create({
      data: {
        bookingId: data.bookingId,
        machineryId: data.machineryId,
        operatorId: data.operatorId,
        scheduledStart: start,
        scheduledEnd: end,
        bufferMinutes,
        estimatedTravelMinutes: data.estimatedTravelMinutes ?? 0,
        notes: data.notes || null,
        status: 'ACTIVE',
        approvedById: actor.id,
        approvedAt: new Date(),
      },
      include: ALLOCATION_INCLUDE,
    });

    return created;
  });

  await notificationService.safeNotify(async () => {
    if (allocation.operator?.userId) {
      await notificationService.createNotification({
        userId: allocation.operator.userId,
        title: 'Schedule assigned',
        message: `You have been scheduled to operate ${allocation.machinery?.name || 'machinery'} for booking ${allocation.booking?.bookingNumber || ''}.`,
        type: 'INFO',
        category: 'SCHEDULING',
        actionUrl: '/operator/dashboard',
        dedupeKey: `schedule-op:${allocation.id}`,
      });
    }
    if (allocation.booking?.farmer?.userId) {
      await notificationService.createNotification({
        userId: allocation.booking.farmer.userId,
        title: 'Machinery & operator scheduled',
        message: `${allocation.machinery?.name || 'Equipment'} with ${allocation.operator?.user?.name || 'an operator'} is scheduled for booking ${allocation.booking?.bookingNumber || ''}.`,
        type: 'SUCCESS',
        category: 'SCHEDULING',
        actionUrl: '/farmer/bookings',
        dedupeKey: `schedule-farmer:${allocation.id}`,
      });
    }
  });

  return allocation;
}
