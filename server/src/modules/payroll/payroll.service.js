import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import * as notificationService from '../notifications/notification.service.js';

function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function toFixedMoney(value) {
  return roundCurrency(value).toFixed(2);
}

async function generateUniquePayrollNumber(tx) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('payroll_number_seq'))`;
  const year = new Date().getFullYear();
  const prefix = `PAYROLL-${year}-`;

  const latest = await tx.payrollRecord.findFirst({
    where: { payrollNumber: { startsWith: prefix } },
    orderBy: { payrollNumber: 'desc' },
    select: { payrollNumber: true },
  });

  let nextSeq = 1;
  if (latest?.payrollNumber) {
    const parts = latest.payrollNumber.split('-');
    const parsed = Number.parseInt(parts[2], 10);
    if (!Number.isNaN(parsed)) {
      nextSeq = parsed + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

async function resolveVerifiedJobsForPayroll(tx, { operatorId, periodStart, periodEnd, fallbackJobs }) {
  if ((!fallbackJobs || fallbackJobs.length === 0) && typeof tx.job?.findMany === 'function') {
    const jobs = await tx.job.findMany({
      where: {
        operatorId,
        status: 'VERIFIED',
        actualStart: { not: null },
        actualEnd: {
          gte: periodStart,
          lte: periodEnd,
        },
      },
      orderBy: { actualStart: 'asc' },
    });

    if (jobs.length === 0) {
      throw new AppError('No verified jobs found for this operator in the selected period', 400);
    }

    return jobs.map((job) => {
      const hours =
        job.actualWorkingHours != null
          ? Number(job.actualWorkingHours)
          : (new Date(job.actualEnd) - new Date(job.actualStart)) / (1000 * 60 * 60);
      if (!Number.isFinite(hours) || hours <= 0) {
        throw new AppError(`Job ${job.jobNumber || job.id} has invalid actual start/end hours`, 400);
      }
      return {
        jobId: job.id,
        jobNumberSnapshot: job.jobNumber || null,
        workDate: job.actualEnd,
        verifiedHours: roundCurrency(hours),
      };
    });
  }

  if (!fallbackJobs || fallbackJobs.length === 0) {
    throw new AppError(
      'No verified jobs provided. At least one VERIFIED job is required to calculate payroll.',
      400
    );
  }

  const dbJobsById = new Map();
  if (typeof tx.job?.findMany === 'function') {
    const dbJobs = await tx.job.findMany({
      where: { id: { in: fallbackJobs.map((j) => j.jobId) } },
    });
    for (const j of dbJobs) {
      dbJobsById.set(j.id, j);
    }
  }

  return fallbackJobs.map((job) => {
    const dbJob = dbJobsById.get(job.jobId);
    if (dbJob) {
      if (dbJob.operatorId !== operatorId) {
        throw new AppError(`Job ${dbJob.jobNumber || dbJob.id} is not assigned to this operator`, 409);
      }
      if (dbJob.status !== 'VERIFIED') {
        throw new AppError(
          `Job ${dbJob.jobNumber || dbJob.id} cannot be included in payroll because its status is ${dbJob.status}. Only VERIFIED jobs are eligible.`,
          409
        );
      }
      const computedHours =
        dbJob.actualWorkingHours != null
          ? Number(dbJob.actualWorkingHours)
          : dbJob.actualStart && dbJob.actualEnd
            ? (new Date(dbJob.actualEnd) - new Date(dbJob.actualStart)) / (1000 * 60 * 60)
            : Number(job.verifiedHours);
      if (!Number.isFinite(computedHours) || computedHours <= 0) {
        throw new AppError(`Job ${dbJob.jobNumber || dbJob.id} must have positive verified hours`, 400);
      }
      return {
        jobId: dbJob.id,
        jobNumberSnapshot: dbJob.jobNumber || job.jobNumber || null,
        workDate: dbJob.actualEnd || (job.workDate ? new Date(job.workDate) : periodEnd),
        verifiedHours: roundCurrency(computedHours),
      };
    }

    if (job.status !== 'VERIFIED') {
      throw new AppError(
        `Job ${job.jobNumber || job.jobId} cannot be included in payroll because its status is ${job.status}. Only VERIFIED jobs are eligible.`,
        409
      );
    }
    if (Number(job.verifiedHours) <= 0) {
      throw new AppError(`Job ${job.jobNumber || job.jobId} must have positive verifiedHours`, 400);
    }

    return {
      jobId: job.jobId,
      jobNumberSnapshot: job.jobNumber || null,
      workDate: job.workDate ? new Date(job.workDate) : periodEnd,
      verifiedHours: roundCurrency(job.verifiedHours),
    };
  });
}

export async function listOperators() {
  return prisma.operatorProfile.findMany({
    orderBy: { employeeCode: 'asc' },
    include: {
      user: {
        select: { id: true, name: true, email: true, phone: true, isActive: true },
      },
    },
  });
}

export async function listEligibleJobsForPayroll() {
  const usedItems = await prisma.payrollItem.findMany({
    where: { payrollRecord: { status: { not: 'CANCELLED' } } },
    select: { jobId: true },
  });
  const usedJobIds = new Set(usedItems.map((i) => i.jobId));

  if (typeof prisma.job?.findMany === 'function') {
    const jobs = await prisma.job.findMany({
      where: { status: 'VERIFIED' },
      include: { machinery: { select: { name: true } } },
      orderBy: { actualEnd: 'desc' },
      take: 50,
    });
    const dbEligible = jobs
      .filter((j) => !usedJobIds.has(j.id))
      .map((j) => {
        const hours =
          j.actualWorkingHours != null
            ? Number(j.actualWorkingHours)
            : j.actualStart && j.actualEnd
              ? Math.max(0.5, Number(((new Date(j.actualEnd) - new Date(j.actualStart)) / 3600000).toFixed(2)))
              : 4;
        return {
          jobId: j.id,
          jobNumber: j.jobNumber,
          machineryName: j.machinery?.name || 'Machinery',
          workDate: (j.actualEnd || j.createdAt).toISOString().slice(0, 10),
          suggestedHours: hours,
        };
      });
    if (dbEligible.length > 0) {
      return dbEligible;
    }
  }

  const invoices = await prisma.invoice.findMany({
    where: { status: { not: 'CANCELLED' } },
    orderBy: { issuedAt: 'desc' },
    take: 50,
    select: {
      jobId: true,
      jobNumberSnapshot: true,
      machineryNameSnapshot: true,
      farmerNameSnapshot: true,
      issuedAt: true,
    },
  });

  return invoices
    .filter((inv) => !usedJobIds.has(inv.jobId))
    .map((inv) => ({
      jobId: inv.jobId,
      jobNumber: inv.jobNumberSnapshot || inv.jobId,
      machineryName: inv.machineryNameSnapshot || 'Machinery',
      farmerName: inv.farmerNameSnapshot,
      workDate: new Date(inv.issuedAt).toISOString().slice(0, 10),
      suggestedHours: 4,
    }));
}

export async function updateOperatorWage({ operatorId, hourlyWage, user, ipAddress }) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.operatorProfile.findUnique({
      where: { id: operatorId },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!existing) {
      throw new AppError('Operator profile not found', 404);
    }

    const updated = await tx.operatorProfile.update({
      where: { id: operatorId },
      data: { hourlyWage: toFixedMoney(hourlyWage) },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, isActive: true } },
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'OPERATOR_WAGE_UPDATED',
        entityType: 'OperatorProfile',
        entityId: updated.id,
        oldValue: { hourlyWage: existing.hourlyWage.toString() },
        newValue: { hourlyWage: updated.hourlyWage.toString() },
        ipAddress: ipAddress || null,
      },
    });

    return updated;
  });
}

export async function calculatePayroll({ payload, user, ipAddress }) {
  const periodStart = new Date(payload.periodStart);
  const periodEnd = new Date(payload.periodEnd);
  if (periodEnd < periodStart) {
    throw new AppError('Payroll period end date must be on or after start date', 400);
  }

  const adjustments = roundCurrency(payload.adjustments ?? 0);
  if (adjustments !== 0 && !payload.adjustmentReason?.trim()) {
    throw new AppError('Adjustment reason is required when applying payroll adjustments', 400);
  }

  const payroll = await prisma.$transaction(async (tx) => {
    const operator = await tx.operatorProfile.findUnique({
      where: { id: payload.operatorId },
      include: {
        user: { select: { id: true, name: true, isActive: true } },
      },
    });

    if (!operator) {
      throw new AppError('Operator profile not found', 404);
    }

    const hourlyRate = roundCurrency(operator.hourlyWage);
    if (hourlyRate <= 0) {
      throw new AppError('Operator hourly wage must be configured (> 0) before calculating payroll', 400);
    }

    const overlapping = await tx.payrollRecord.findFirst({
      where: {
        operatorId: operator.id,
        status: { not: 'CANCELLED' },
        periodStart: { lte: periodEnd },
        periodEnd: { gte: periodStart },
      },
      select: { id: true, payrollNumber: true },
    });

    if (overlapping) {
      throw new AppError(
        `An active payroll record (${overlapping.payrollNumber}) already overlaps this period for the operator`,
        409
      );
    }

    const eligibleJobs = await resolveVerifiedJobsForPayroll(tx, {
      operatorId: operator.id,
      periodStart,
      periodEnd,
      fallbackJobs: payload.verifiedJobs,
    });

    const seenJobIds = new Set();
    for (const j of eligibleJobs) {
      if (seenJobIds.has(j.jobId)) {
        throw new AppError(`Duplicate job ${j.jobId} in payroll calculation`, 409);
      }
      seenJobIds.add(j.jobId);
    }

    const alreadyPaidItem = await tx.payrollItem.findFirst({
      where: {
        jobId: { in: Array.from(seenJobIds) },
        payrollRecord: { status: { not: 'CANCELLED' } },
      },
      select: { jobId: true, payrollRecord: { select: { payrollNumber: true } } },
    });

    if (alreadyPaidItem) {
      throw new AppError(
        `Job ${alreadyPaidItem.jobId} is already included in payroll ${alreadyPaidItem.payrollRecord.payrollNumber}`,
        409
      );
    }

    const itemRows = eligibleJobs.map((job) => {
      const hours = roundCurrency(job.verifiedHours);
      const amount = roundCurrency(hours * hourlyRate);
      return {
        jobId: job.jobId,
        jobNumberSnapshot: job.jobNumberSnapshot,
        workDate: job.workDate,
        verifiedHours: toFixedMoney(hours),
        hourlyRateSnapshot: toFixedMoney(hourlyRate),
        amount: toFixedMoney(amount),
        _hoursNum: hours,
        _amountNum: amount,
      };
    });

    const totalVerifiedHours = roundCurrency(
      itemRows.reduce((sum, item) => sum + item._hoursNum, 0)
    );
    const grossAmount = roundCurrency(itemRows.reduce((sum, item) => sum + item._amountNum, 0));
    const finalAmount = roundCurrency(grossAmount + adjustments);

    if (finalAmount < 0) {
      throw new AppError('Final payroll amount cannot be negative', 400);
    }

    const payrollNumber = await generateUniquePayrollNumber(tx);

    const created = await tx.payrollRecord.create({
      data: {
        payrollNumber,
        operatorId: operator.id,
        periodStart,
        periodEnd,
        totalVerifiedHours: toFixedMoney(totalVerifiedHours),
        hourlyRateSnapshot: toFixedMoney(hourlyRate),
        grossAmount: toFixedMoney(grossAmount),
        adjustments: toFixedMoney(adjustments),
        adjustmentReason: payload.adjustmentReason?.trim() || null,
        finalAmount: toFixedMoney(finalAmount),
        status: 'CALCULATED',
        notes: payload.notes || null,
        createdById: user.id,
        items: {
          create: itemRows.map(({ _hoursNum, _amountNum, ...dbItem }) => dbItem),
        },
      },
      include: {
        operator: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        items: true,
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'PAYROLL_CALCULATED',
        entityType: 'PayrollRecord',
        entityId: created.id,
        newValue: {
          payrollNumber: created.payrollNumber,
          operatorId: created.operatorId,
          totalVerifiedHours: created.totalVerifiedHours.toString(),
          hourlyRateSnapshot: created.hourlyRateSnapshot.toString(),
          finalAmount: created.finalAmount.toString(),
        },
        ipAddress: ipAddress || null,
      },
    });

    return created;
  });

  await notificationService.safeNotify(async () => {
    await notificationService.notifyRole('OWNER', {
      title: 'Payroll pending approval',
      message: `Payroll ${payroll.payrollNumber} (₹${payroll.finalAmount}) for ${payroll.operator?.user?.name || 'Operator'} is awaiting approval.`,
      type: 'INFO',
      category: 'PAYROLL',
      actionUrl: '/owner/payroll',
      dedupeKey: `payroll-calc:${payroll.id}`,
    });
  });

  return payroll;
}

async function resolveOperatorScopeForUser(user) {
  if (user.role !== 'OPERATOR') {
    return null;
  }

  const profile = await prisma.operatorProfile.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });

  return profile?.id || '__no_operator_profile__';
}

export async function listPayrollRecords({ user, query }) {
  const { page, limit, skip } = parsePagination(query);
  const scopedOperatorId = await resolveOperatorScopeForUser(user);

  const andConditions = [];
  if (scopedOperatorId) {
    andConditions.push({ operatorId: scopedOperatorId });
  } else if (query.operatorId) {
    andConditions.push({ operatorId: query.operatorId });
  }
  if (query.status) {
    andConditions.push({ status: query.status });
  }
  if (query.fromDate) {
    andConditions.push({ periodStart: { gte: new Date(query.fromDate) } });
  }
  if (query.toDate) {
    andConditions.push({ periodEnd: { lte: new Date(query.toDate) } });
  }
  if (query.search) {
    andConditions.push({
      OR: [
        { payrollNumber: { contains: query.search, mode: 'insensitive' } },
        { operator: { employeeCode: { contains: query.search, mode: 'insensitive' } } },
        { operator: { user: { name: { contains: query.search, mode: 'insensitive' } } } },
      ],
    });
  }

  const where = andConditions.length > 0 ? { AND: andConditions } : {};
  const orderBy = { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' };

  const [records, total] = await Promise.all([
    prisma.payrollRecord.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        operator: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        items: true,
      },
    }),
    prisma.payrollRecord.count({ where }),
  ]);

  return {
    records,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getPayrollById({ id, user }) {
  const record = await prisma.payrollRecord.findUnique({
    where: { id },
    include: {
      operator: {
        include: { user: { select: { id: true, name: true, email: true, phone: true } } },
      },
      approvedBy: { select: { id: true, name: true, role: true } },
      createdBy: { select: { id: true, name: true, role: true } },
      items: true,
    },
  });

  if (!record) {
    throw new AppError('Payroll record not found', 404);
  }

  if (user.role === 'OPERATOR' && record.operator?.userId !== user.id) {
    throw new AppError('You are not authorized to access this payroll record', 403);
  }

  return record;
}

export async function approvePayroll({ id, user, ipAddress }) {
  const approved = await prisma.$transaction(async (tx) => {
    const existing = await tx.payrollRecord.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Payroll record not found', 404);
    }
    if (!['DRAFT', 'CALCULATED'].includes(existing.status)) {
      throw new AppError(`Cannot approve payroll with status ${existing.status}`, 409);
    }

    const updated = await tx.payrollRecord.update({
      where: { id },
      data: {
        status: 'APPROVED',
        approvedById: user.id,
        approvedAt: new Date(),
      },
      include: {
        operator: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        approvedBy: { select: { id: true, name: true, role: true } },
        items: true,
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'PAYROLL_APPROVED',
        entityType: 'PayrollRecord',
        entityId: updated.id,
        oldValue: { status: existing.status },
        newValue: { status: 'APPROVED' },
        ipAddress: ipAddress || null,
      },
    });

    return updated;
  });

  await notificationService.safeNotify(async () => {
    if (approved.operator?.userId) {
      await notificationService.createNotification({
        userId: approved.operator.userId,
        title: 'Payroll approved',
        message: `Your payroll ${approved.payrollNumber} for ₹${approved.finalAmount} has been approved.`,
        type: 'SUCCESS',
        category: 'PAYROLL',
        actionUrl: '/operator/payroll',
        dedupeKey: `payroll-approved:${approved.id}`,
      });
    }
  });

  return approved;
}

export async function payPayroll({ id, payload, user, ipAddress }) {
  const paid = await prisma.$transaction(async (tx) => {
    const existing = await tx.payrollRecord.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Payroll record not found', 404);
    }
    if (existing.status !== 'APPROVED') {
      throw new AppError(
        `Payroll must be APPROVED before recording payment. Current status: ${existing.status}`,
        409
      );
    }

    const updated = await tx.payrollRecord.update({
      where: { id },
      data: {
        status: 'PAID',
        paidAt: payload.paidAt ? new Date(payload.paidAt) : new Date(),
        paymentReference: payload.paymentReference || null,
        notes: payload.notes ? (existing.notes ? `${existing.notes}\n${payload.notes}` : payload.notes) : existing.notes,
      },
      include: {
        operator: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        approvedBy: { select: { id: true, name: true, role: true } },
        items: true,
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'PAYROLL_PAID',
        entityType: 'PayrollRecord',
        entityId: updated.id,
        oldValue: { status: existing.status },
        newValue: {
          status: 'PAID',
          finalAmount: updated.finalAmount.toString(),
          paymentReference: updated.paymentReference,
        },
        ipAddress: ipAddress || null,
      },
    });

    return updated;
  });

  await notificationService.safeNotify(async () => {
    if (paid.operator?.userId) {
      await notificationService.createNotification({
        userId: paid.operator.userId,
        title: 'Payroll payment recorded',
        message: `Payment of ₹${paid.finalAmount} for payroll ${paid.payrollNumber} has been recorded.`,
        type: 'SUCCESS',
        category: 'PAYROLL',
        actionUrl: '/operator/payroll',
        dedupeKey: `payroll-paid:${paid.id}`,
      });
    }
  });

  return paid;
}

export async function getPayrollSummary({ user }) {
  const scopedOperatorId = await resolveOperatorScopeForUser(user);
  const baseWhere = scopedOperatorId ? { operatorId: scopedOperatorId } : {};

  const [totalAgg, paidAgg, approvedPendingAgg, operatorCount] = await Promise.all([
    prisma.payrollRecord.aggregate({
      where: { ...baseWhere, status: { not: 'CANCELLED' } },
      _sum: { finalAmount: true, totalVerifiedHours: true },
      _count: { id: true },
    }),
    prisma.payrollRecord.aggregate({
      where: { ...baseWhere, status: 'PAID' },
      _sum: { finalAmount: true },
    }),
    prisma.payrollRecord.aggregate({
      where: { ...baseWhere, status: 'APPROVED' },
      _sum: { finalAmount: true },
    }),
    prisma.operatorProfile.count(),
  ]);

  return {
    totalRecords: totalAgg._count.id,
    totalVerifiedHours: toFixedMoney(totalAgg._sum.totalVerifiedHours || 0),
    totalPayrollAmount: toFixedMoney(totalAgg._sum.finalAmount || 0),
    totalPaidAmount: toFixedMoney(paidAgg._sum.finalAmount || 0),
    approvedPendingPayment: toFixedMoney(approvedPendingAgg._sum.finalAmount || 0),
    operatorCount,
  };
}
