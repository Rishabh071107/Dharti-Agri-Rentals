import crypto from 'node:crypto';
import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import { SAFE_USER_SELECT } from '../../middleware/auth.middleware.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import { intervalsOverlap } from '../scheduling/scheduling.service.js';

export const JOB_INCLUDE = {
  booking: {
    include: {
      machineryCategory: true,
    },
  },
  farmer: {
    include: { user: { select: SAFE_USER_SELECT } },
  },
  field: true,
  machinery: {
    include: { category: true },
  },
  operator: {
    include: { user: { select: SAFE_USER_SELECT } },
  },
  verifiedBy: { select: SAFE_USER_SELECT },
  evidence: {
    orderBy: { createdAt: 'desc' },
  },
};

const ACTIVE_JOB_STATUSES = ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'SUBMITTED'];

function generateJobNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `JOB-${datePart}-${suffix}`;
}

async function resolveActorOperatorProfile(userId) {
  const profile = await prisma.operatorProfile.findUnique({ where: { userId } });
  if (!profile) {
    throw new AppError('Operator profile not found for this account', 404);
  }
  return profile;
}

async function resolveActorFarmerProfile(userId) {
  const profile = await prisma.farmerProfile.findUnique({ where: { userId } });
  if (!profile) {
    throw new AppError('Farmer profile not found for this account', 404);
  }
  return profile;
}

function assertJobAccess(job, actor) {
  if (actor.role === 'OPERATOR' && job.operator?.userId !== actor.id) {
    throw new AppError('You do not have permission to access an unassigned job', 403);
  }
  if (actor.role === 'FARMER' && job.farmer?.userId !== actor.id) {
    throw new AppError('You do not have permission to access another farmer job', 403);
  }
}

async function assertNoJobOverlap(tx, { machineryId, operatorId, start, end, excludeJobId = null }) {
  const overlapping = await tx.job.findMany({
    where: {
      status: { in: ACTIVE_JOB_STATUSES },
      ...(excludeJobId ? { id: { not: excludeJobId } } : {}),
      OR: [{ machineryId }, { operatorId }],
    },
  });

  for (const existing of overlapping) {
    if (intervalsOverlap(existing.scheduledStart, existing.scheduledEnd, start, end)) {
      if (existing.machineryId === machineryId) {
        throw new AppError('Machinery is already assigned to an overlapping active job', 409);
      }
      if (existing.operatorId === operatorId) {
        throw new AppError('Operator is already assigned to an overlapping active job', 409);
      }
    }
  }
}

export async function listJobs(query = {}, actor) {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 10, maxLimit: 100 });
  const where = {};

  if (actor.role === 'OPERATOR') {
    const opProfile = await resolveActorOperatorProfile(actor.id);
    where.operatorId = opProfile.id;
  } else if (actor.role === 'FARMER') {
    const farmerProfile = await resolveActorFarmerProfile(actor.id);
    where.farmerId = farmerProfile.id;
  } else {
    if (query.operatorId) where.operatorId = query.operatorId;
    if (query.farmerId) where.farmerId = query.farmerId;
  }

  if (query.machineryId) where.machineryId = query.machineryId;
  if (query.status) where.status = query.status;

  if (query.search) {
    where.OR = [
      { jobNumber: { contains: query.search, mode: 'insensitive' } },
      { booking: { bookingNumber: { contains: query.search, mode: 'insensitive' } } },
      { farmer: { user: { name: { contains: query.search, mode: 'insensitive' } } } },
      { machinery: { name: { contains: query.search, mode: 'insensitive' } } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.job.findMany({
      where,
      include: JOB_INCLUDE,
      orderBy: { scheduledStart: 'desc' },
      skip,
      take: limit,
    }),
    prisma.job.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function createJobFromBooking(data) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: data.bookingId },
      include: { allocation: true, job: true },
    });

    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (booking.job) {
      throw new AppError('A job has already been created for this booking', 409);
    }

    if (booking.status !== 'APPROVED' && booking.status !== 'SCHEDULED') {
      throw new AppError(
        `Only APPROVED or SCHEDULED bookings can be converted to jobs (current: ${booking.status})`,
        409
      );
    }

    const machineryId = data.machineryId || booking.allocation?.machineryId;
    const operatorId = data.operatorId || booking.allocation?.operatorId;
    const startRaw = data.scheduledStart || booking.allocation?.scheduledStart;
    const endRaw = data.scheduledEnd || booking.allocation?.scheduledEnd;

    if (!machineryId || !operatorId || !startRaw || !endRaw) {
      throw new AppError(
        'machineryId, operatorId, scheduledStart, and scheduledEnd are required when booking has no schedule allocation',
        400
      );
    }

    const scheduledStart = new Date(startRaw);
    const scheduledEnd = new Date(endRaw);
    if (scheduledEnd <= scheduledStart) {
      throw new AppError('scheduledEnd must be after scheduledStart', 400);
    }

    const machinery = await tx.machinery.findUnique({ where: { id: machineryId } });
    if (!machinery) {
      throw new AppError('Assigned machinery not found', 404);
    }
    if (machinery.status !== 'AVAILABLE' && machinery.status !== 'ALLOCATED') {
      throw new AppError(
        `Machinery ${machinery.name} cannot be assigned while status is ${machinery.status}`,
        409
      );
    }

    const operator = await tx.operatorProfile.findUnique({
      where: { id: operatorId },
      include: { user: true },
    });
    if (!operator || !operator.isAvailable || !operator.user?.isActive) {
      throw new AppError('Assigned operator is not active or available', 409);
    }

    await assertNoJobOverlap(tx, {
      machineryId,
      operatorId,
      start: scheduledStart,
      end: scheduledEnd,
    });

    const job = await tx.job.create({
      data: {
        jobNumber: generateJobNumber(),
        bookingId: booking.id,
        farmerId: booking.farmerId,
        fieldId: booking.fieldId || null,
        machineryId,
        operatorId,
        scheduledStart,
        scheduledEnd,
        requestedArea: booking.requestedArea,
        areaUnit: booking.areaUnit,
        status: 'ASSIGNED',
        managerNotes: data.managerNotes || null,
      },
      include: JOB_INCLUDE,
    });

    if (booking.status === 'APPROVED') {
      await tx.booking.update({
        where: { id: booking.id },
        data: { status: 'SCHEDULED' },
      });
    }

    return job;
  });
}

export async function getJobById(id, actor) {
  const job = await prisma.job.findUnique({
    where: { id },
    include: JOB_INCLUDE,
  });

  if (!job) {
    throw new AppError('Job not found', 404);
  }

  assertJobAccess(job, actor);
  return job;
}

export async function reassignJob(id, data) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.job.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Job not found', 404);
    }

    if (existing.status !== 'ASSIGNED' && existing.status !== 'ACCEPTED') {
      throw new AppError(`Cannot reassign job in ${existing.status} status`, 409);
    }

    const machineryId = data.machineryId || existing.machineryId;
    const operatorId = data.operatorId || existing.operatorId;
    const scheduledStart = data.scheduledStart ? new Date(data.scheduledStart) : existing.scheduledStart;
    const scheduledEnd = data.scheduledEnd ? new Date(data.scheduledEnd) : existing.scheduledEnd;

    if (scheduledEnd <= scheduledStart) {
      throw new AppError('scheduledEnd must be after scheduledStart', 400);
    }

    const machinery = await tx.machinery.findUnique({ where: { id: machineryId } });
    if (!machinery || (machinery.status !== 'AVAILABLE' && machinery.status !== 'ALLOCATED')) {
      throw new AppError('Selected machinery is not available for assignment', 409);
    }

    const operator = await tx.operatorProfile.findUnique({
      where: { id: operatorId },
      include: { user: true },
    });
    if (!operator || !operator.isAvailable || !operator.user?.isActive) {
      throw new AppError('Selected operator is not active or available', 409);
    }

    await assertNoJobOverlap(tx, {
      machineryId,
      operatorId,
      start: scheduledStart,
      end: scheduledEnd,
      excludeJobId: id,
    });

    return tx.job.update({
      where: { id },
      data: {
        machineryId,
        operatorId,
        scheduledStart,
        scheduledEnd,
        ...(data.managerNotes !== undefined ? { managerNotes: data.managerNotes } : {}),
      },
      include: JOB_INCLUDE,
    });
  });
}

function assertOperatorExecutionAccess(job, actor) {
  if (actor.role === 'OPERATOR' && job.operator?.userId !== actor.id) {
    throw new AppError('You do not have permission to execute an unassigned job', 403);
  }
}

export async function startJob(id, data, actor) {
  const existing = await prisma.job.findUnique({
    where: { id },
    include: JOB_INCLUDE,
  });
  if (!existing) {
    throw new AppError('Job not found', 404);
  }

  assertOperatorExecutionAccess(existing, actor);

  if (existing.status !== 'ASSIGNED' && existing.status !== 'ACCEPTED') {
    throw new AppError(`Cannot start job in ${existing.status} status`, 409);
  }

  return prisma.$transaction(async (tx) => {
    await tx.booking.update({
      where: { id: existing.bookingId },
      data: { status: 'IN_PROGRESS' },
    });

    return tx.job.update({
      where: { id },
      data: {
        status: 'IN_PROGRESS',
        actualStart: existing.actualStart || new Date(),
        ...(data.initialMeterReading !== undefined
          ? { initialMeterReading: data.initialMeterReading }
          : {}),
        ...(data.operatorNotes !== undefined ? { operatorNotes: data.operatorNotes } : {}),
      },
      include: JOB_INCLUDE,
    });
  });
}

export async function completeJob(id, data, actor) {
  const existing = await prisma.job.findUnique({
    where: { id },
    include: JOB_INCLUDE,
  });
  if (!existing) {
    throw new AppError('Job not found', 404);
  }

  assertOperatorExecutionAccess(existing, actor);

  if (existing.status !== 'IN_PROGRESS') {
    throw new AppError(`Only IN_PROGRESS jobs can be submitted for completion (current: ${existing.status})`, 409);
  }

  if (
    existing.initialMeterReading !== null &&
    data.finalMeterReading !== null &&
    data.finalMeterReading !== undefined &&
    Number(data.finalMeterReading) < Number(existing.initialMeterReading)
  ) {
    throw new AppError('Final meter reading cannot be less than initial meter reading', 400);
  }

  return prisma.job.update({
    where: { id },
    data: {
      status: 'SUBMITTED',
      actualEnd: new Date(),
      ...(data.finalMeterReading !== undefined ? { finalMeterReading: data.finalMeterReading } : {}),
      completedArea: data.completedArea,
      actualWorkingHours: data.actualWorkingHours,
      ...(data.operatorNotes !== undefined ? { operatorNotes: data.operatorNotes } : {}),
    },
    include: JOB_INCLUDE,
  });
}

export async function addJobEvidence(id, { file, evidenceType = 'COMPLETION', notes }, actor) {
  if (!file) {
    throw new AppError('Evidence image file is required', 400);
  }

  const existing = await prisma.job.findUnique({
    where: { id },
    include: JOB_INCLUDE,
  });
  if (!existing) {
    throw new AppError('Job not found', 404);
  }

  assertOperatorExecutionAccess(existing, actor);

  const evidence = await prisma.jobEvidence.create({
    data: {
      jobId: id,
      evidenceType: ['BEFORE', 'AFTER', 'COMPLETION'].includes(evidenceType)
        ? evidenceType
        : 'COMPLETION',
      fileUrl: `/api/v1/jobs/${id}/evidence`,
      fileName: file.filename,
      mimeType: file.mimetype,
      fileSize: file.size,
      notes: notes || null,
      uploadedById: actor.id,
    },
  });

  return prisma.jobEvidence.update({
    where: { id: evidence.id },
    data: { fileUrl: `/api/v1/jobs/${id}/evidence/${evidence.id}/file` },
  });
}

export async function getJobEvidenceFile(jobId, evidenceId, actor) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: JOB_INCLUDE,
  });
  if (!job) {
    throw new AppError('Job not found', 404);
  }

  assertJobAccess(job, actor);

  const evidence = await prisma.jobEvidence.findFirst({
    where: { id: evidenceId, jobId },
  });
  if (!evidence) {
    throw new AppError('Evidence not found', 404);
  }

  return evidence;
}

export async function verifyJob(id, { decision, verificationRemarks }, actor) {
  const existing = await prisma.job.findUnique({
    where: { id },
    include: JOB_INCLUDE,
  });
  if (!existing) {
    throw new AppError('Job not found', 404);
  }

  if (existing.status !== 'SUBMITTED') {
    throw new AppError(`Only SUBMITTED jobs can be verified or disputed (current: ${existing.status})`, 409);
  }

  if (decision === 'DISPUTED' && (!verificationRemarks || !verificationRemarks.trim())) {
    throw new AppError('Verification remarks are required when disputing a job', 400);
  }

  return prisma.$transaction(async (tx) => {
    if (decision === 'VERIFIED') {
      await tx.booking.update({
        where: { id: existing.bookingId },
        data: { status: 'COMPLETED' },
      });
    }

    return tx.job.update({
      where: { id },
      data: {
        status: decision,
        verificationRemarks: verificationRemarks || null,
        verifiedById: actor.id,
        verifiedAt: new Date(),
      },
      include: JOB_INCLUDE,
    });
  });
}
