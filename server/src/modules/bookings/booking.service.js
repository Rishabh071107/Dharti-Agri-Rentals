import crypto from 'node:crypto';
import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import { SAFE_USER_SELECT } from '../../middleware/auth.middleware.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import { convertToAcres } from '../../utils/areaUnits.js';
import * as notificationService from '../notifications/notification.service.js';
import { getOrCreateBusinessSettings } from '../settings/settings.service.js';

const BOOKING_INCLUDE = {
  farmer: {
    include: {
      user: { select: SAFE_USER_SELECT },
    },
  },
  field: true,
  machineryCategory: true,
  requestedMachine: true,
  reviewedBy: { select: SAFE_USER_SELECT },
  allocation: true,
  job: { select: { id: true, jobNumber: true, status: true } },
};

function generateBookingNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `BKG-${datePart}-${suffix}`;
}

async function resolveActorFarmerProfile(userId) {
  const profile = await prisma.farmerProfile.findUnique({ where: { userId } });
  if (!profile) {
    throw new AppError('Farmer profile not found for this account', 404);
  }
  return profile;
}

function assertBookingAccess(booking, actor) {
  if (actor.role === 'FARMER' && booking.farmer?.userId !== actor.id) {
    throw new AppError('You do not have permission to access another farmer booking', 403);
  }
}

export async function listBookings(query = {}, actor) {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 10, maxLimit: 100 });
  const where = {};

  if (actor.role === 'FARMER') {
    const actorProfile = await resolveActorFarmerProfile(actor.id);
    where.farmerId = actorProfile.id;
  } else if (query.farmerId) {
    where.farmerId = query.farmerId;
  }

  if (query.status) {
    where.status = query.status;
  }

  if (query.machineryCategoryId) {
    where.machineryCategoryId = query.machineryCategoryId;
  }

  if (query.fromDate || query.toDate) {
    where.preferredDate = {};
    if (query.fromDate) where.preferredDate.gte = new Date(query.fromDate);
    if (query.toDate) where.preferredDate.lte = new Date(query.toDate);
  }

  if (query.search) {
    where.OR = [
      { bookingNumber: { contains: query.search, mode: 'insensitive' } },
      { locationDescription: { contains: query.search, mode: 'insensitive' } },
      { farmer: { farmerCode: { contains: query.search, mode: 'insensitive' } } },
      { farmer: { user: { name: { contains: query.search, mode: 'insensitive' } } } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: BOOKING_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.booking.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function createBooking(data, actor) {
  let targetFarmerId = data.farmerId;

  if (actor.role === 'FARMER') {
    const actorProfile = await resolveActorFarmerProfile(actor.id);
    if (targetFarmerId && targetFarmerId !== actorProfile.id) {
      throw new AppError('Farmers can only create bookings for themselves', 403);
    }
    targetFarmerId = actorProfile.id;
  } else if (!targetFarmerId) {
    throw new AppError('farmerId is required when creating a booking as staff', 400);
  }

  const farmer = await prisma.farmerProfile.findUnique({ where: { id: targetFarmerId } });
  if (!farmer || !farmer.isActive) {
    throw new AppError('Active farmer profile is required to create a booking', 400);
  }

  const bizSettings = await getOrCreateBusinessSettings();
  const bighaToAcre = Number(bizSettings?.bighaToAcreFactor || 0.625);

  if (data.fieldId) {
    const field = await prisma.farmerField.findUnique({ where: { id: data.fieldId } });
    if (!field || !field.isActive) {
      throw new AppError('Selected field not found or inactive', 404);
    }
    if (field.farmerId !== targetFarmerId) {
      throw new AppError('Selected field does not belong to the specified farmer', 400);
    }

    const requestedAreaNum = Number(data.requestedArea);
    const registeredAreaNum = Number(field.area);
    if (data.areaUnit === field.areaUnit) {
      if (requestedAreaNum > registeredAreaNum) {
        throw new AppError(
          `Requested area cannot exceed the selected field's registered area (${registeredAreaNum} ${field.areaUnit})`,
          400
        );
      }
    } else {
      const requestedAcres = convertToAcres(requestedAreaNum, data.areaUnit, { bighaToAcre });
      const registeredAcres = convertToAcres(registeredAreaNum, field.areaUnit, { bighaToAcre });
      if (requestedAcres !== null && registeredAcres !== null && requestedAcres > registeredAcres + 0.0001) {
        throw new AppError(
          `Requested area cannot exceed the selected field's registered area (${registeredAreaNum} ${field.areaUnit})`,
          400
        );
      }
    }
  }

  const category = await prisma.machineryCategory.findUnique({
    where: { id: data.machineryCategoryId },
  });
  if (!category || !category.isActive) {
    throw new AppError('Valid active machinery category is required', 400);
  }

  if (data.requestedMachineId) {
    const machine = await prisma.machinery.findUnique({
      where: { id: data.requestedMachineId },
    });
    if (!machine || machine.categoryId !== data.machineryCategoryId) {
      throw new AppError('Requested machine does not match selected machinery category', 400);
    }
  }

  const preferredDate = new Date(data.preferredDate);
  if (Number.isNaN(preferredDate.getTime())) {
    throw new AppError('Valid preferredDate is required', 400);
  }

  if (data.preferredStartTime && data.preferredEndTime) {
    const pStart = new Date(data.preferredStartTime);
    const pEnd = new Date(data.preferredEndTime);
    if (!Number.isNaN(pStart.getTime()) && !Number.isNaN(pEnd.getTime()) && pEnd > pStart) {
      const durationHours = (pEnd.getTime() - pStart.getTime()) / 3600000;
      const minHrs = Number(bizSettings?.minBookingHours ?? 0.5);
      const maxHrs = Number(bizSettings?.maxBookingHours ?? 24);
      if (durationHours < minHrs) {
        throw new AppError(`Booking duration must be at least ${minHrs} hour(s)`, 400);
      }
      if (durationHours > maxHrs) {
        throw new AppError(`Booking duration cannot exceed ${maxHrs} hour(s)`, 400);
      }
    }
  }

  const initialStatus = bizSettings?.requireManagerApproval === false ? 'APPROVED' : 'PENDING';

  const booking = await prisma.booking.create({
    data: {
      bookingNumber: generateBookingNumber(),
      farmerId: targetFarmerId,
      fieldId: data.fieldId || null,
      machineryCategoryId: data.machineryCategoryId,
      requestedMachineId: data.requestedMachineId || null,
      requestedArea: data.requestedArea,
      areaUnit: data.areaUnit,
      preferredDate,
      preferredStartTime: data.preferredStartTime ? new Date(data.preferredStartTime) : null,
      preferredEndTime: data.preferredEndTime ? new Date(data.preferredEndTime) : null,
      locationDescription: data.locationDescription,
      notes: data.notes || null,
      status: initialStatus,
    },
    include: BOOKING_INCLUDE,
  });

  await notificationService.safeNotify(async () => {
    const farmerUserId = booking.farmer?.userId || farmer.userId;
    if (farmerUserId) {
      await notificationService.createNotification({
        userId: farmerUserId,
        title: 'Booking request submitted',
        message: `Your booking ${booking.bookingNumber} (${booking.machineryCategory?.name || 'Equipment'}) is pending approval.`,
        type: 'INFO',
        category: 'BOOKING',
        actionUrl: '/farmer/bookings',
        dedupeKey: `booking-created-farmer:${booking.id}`,
      });
    }
    await notificationService.notifyRole('MANAGER', {
      title: 'New booking received',
      message: `${booking.farmer?.user?.name || 'A farmer'} submitted booking ${booking.bookingNumber} for ${booking.machineryCategory?.name || 'machinery'}.`,
      type: 'INFO',
      category: 'BOOKING',
      actionUrl: '/manager/bookings',
      dedupeKey: `booking-created-mgr:${booking.id}`,
    });
  });

  return booking;
}

export async function getBookingById(id, actor) {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: BOOKING_INCLUDE,
  });

  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  assertBookingAccess(booking, actor);
  return booking;
}

export async function updateBooking(id, data, actor) {
  const existing = await prisma.booking.findUnique({
    where: { id },
    include: BOOKING_INCLUDE,
  });

  if (!existing) {
    throw new AppError('Booking not found', 404);
  }

  assertBookingAccess(existing, actor);

  if (existing.status !== 'PENDING') {
    throw new AppError('Only PENDING bookings can be edited', 409);
  }

  if (data.fieldId) {
    const field = await prisma.farmerField.findUnique({ where: { id: data.fieldId } });
    if (!field || field.farmerId !== existing.farmerId) {
      throw new AppError('Selected field does not belong to this farmer', 400);
    }
  }

  return prisma.booking.update({
    where: { id },
    data: {
      ...(data.fieldId !== undefined ? { fieldId: data.fieldId } : {}),
      ...(data.machineryCategoryId !== undefined
        ? { machineryCategoryId: data.machineryCategoryId }
        : {}),
      ...(data.requestedMachineId !== undefined
        ? { requestedMachineId: data.requestedMachineId }
        : {}),
      ...(data.requestedArea !== undefined ? { requestedArea: data.requestedArea } : {}),
      ...(data.areaUnit !== undefined ? { areaUnit: data.areaUnit } : {}),
      ...(data.preferredDate !== undefined
        ? { preferredDate: new Date(data.preferredDate) }
        : {}),
      ...(data.preferredStartTime !== undefined
        ? {
            preferredStartTime: data.preferredStartTime
              ? new Date(data.preferredStartTime)
              : null,
          }
        : {}),
      ...(data.preferredEndTime !== undefined
        ? {
            preferredEndTime: data.preferredEndTime ? new Date(data.preferredEndTime) : null,
          }
        : {}),
      ...(data.locationDescription !== undefined
        ? { locationDescription: data.locationDescription }
        : {}),
      ...(data.notes !== undefined ? { notes: data.notes } : {}),
    },
    include: BOOKING_INCLUDE,
  });
}

export async function approveBooking(id, actor) {
  const existing = await prisma.booking.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Booking not found', 404);
  }

  if (existing.status !== 'PENDING') {
    throw new AppError(`Cannot approve booking in ${existing.status} status`, 409);
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: {
      status: 'APPROVED',
      reviewedById: actor.id,
      reviewedAt: new Date(),
      rejectionReason: null,
    },
    include: BOOKING_INCLUDE,
  });

  await notificationService.safeNotify(async () => {
    const farmerUserId = updated.farmer?.userId;
    if (farmerUserId) {
      await notificationService.createNotification({
        userId: farmerUserId,
        title: 'Booking approved',
        message: `Your booking ${updated.bookingNumber} has been approved and is ready for scheduling.`,
        type: 'SUCCESS',
        category: 'BOOKING',
        actionUrl: '/farmer/bookings',
        dedupeKey: `booking-approved:${updated.id}`,
      });
    }
  });

  return updated;
}

export async function rejectBooking(id, rejectionReason, actor) {
  const existing = await prisma.booking.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Booking not found', 404);
  }

  if (existing.status !== 'PENDING') {
    throw new AppError(`Cannot reject booking in ${existing.status} status`, 409);
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: {
      status: 'REJECTED',
      rejectionReason,
      reviewedById: actor.id,
      reviewedAt: new Date(),
    },
    include: BOOKING_INCLUDE,
  });

  await notificationService.safeNotify(async () => {
    const farmerUserId = updated.farmer?.userId;
    if (farmerUserId) {
      await notificationService.createNotification({
        userId: farmerUserId,
        title: 'Booking rejected',
        message: `Booking ${updated.bookingNumber} was rejected: ${rejectionReason}`,
        type: 'WARNING',
        category: 'BOOKING',
        actionUrl: '/farmer/bookings',
        dedupeKey: `booking-rejected:${updated.id}`,
      });
    }
  });

  return updated;
}

export async function cancelBooking(id, actor) {
  const existing = await prisma.booking.findUnique({
    where: { id },
    include: BOOKING_INCLUDE,
  });

  if (!existing) {
    throw new AppError('Booking not found', 404);
  }

  assertBookingAccess(existing, actor);

  const cancellableByFarmer = existing.status === 'PENDING';
  const cancellableByStaff = existing.status === 'PENDING' || existing.status === 'APPROVED';

  if (actor.role === 'FARMER' && !cancellableByFarmer) {
    throw new AppError('Farmers can only cancel PENDING bookings', 409);
  }
  if (actor.role !== 'FARMER' && !cancellableByStaff) {
    throw new AppError(`Cannot cancel booking in ${existing.status} status`, 409);
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: {
      status: 'CANCELLED',
    },
    include: BOOKING_INCLUDE,
  });

  await notificationService.safeNotify(async () => {
    if (actor.role === 'FARMER') {
      await notificationService.notifyRole('MANAGER', {
        title: 'Booking cancelled by farmer',
        message: `${updated.farmer?.user?.name || 'Farmer'} cancelled booking ${updated.bookingNumber}.`,
        type: 'WARNING',
        category: 'BOOKING',
        actionUrl: '/manager/bookings',
        dedupeKey: `booking-cancelled-mgr:${updated.id}`,
      });
    } else if (updated.farmer?.userId) {
      await notificationService.createNotification({
        userId: updated.farmer.userId,
        title: 'Booking cancelled',
        message: `Booking ${updated.bookingNumber} has been cancelled.`,
        type: 'WARNING',
        category: 'BOOKING',
        actionUrl: '/farmer/bookings',
        dedupeKey: `booking-cancelled-farmer:${updated.id}`,
      });
    }
  });

  return updated;
}
