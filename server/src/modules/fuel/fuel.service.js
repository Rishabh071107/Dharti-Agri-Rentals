import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import * as notificationService from '../notifications/notification.service.js';
import { validateAndSnapshotMachinery } from '../maintenance/machineryIntegration.service.js';

function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function toFixedDecimal(value) {
  return roundCurrency(value).toFixed(2);
}

export async function createFuelRecord({ payload, user, ipAddress }) {
  const quantity = roundCurrency(payload.quantityLitres);
  const pricePerLitre = roundCurrency(payload.pricePerLitre);
  if (quantity <= 0 || pricePerLitre <= 0) {
    throw new AppError('Quantity and price per litre must be greater than 0', 400);
  }

  const totalCost = roundCurrency(quantity * pricePerLitre);

  const fuelRecord = await prisma.$transaction(async (tx) => {
    const machineSnapshot = await validateAndSnapshotMachinery(
      tx,
      payload.machineryId,
      payload.machineryName,
      payload.machineCode
    );

    let jobId = payload.jobId || null;
    let jobNumberSnapshot = payload.jobNumber || null;

    if (jobId && typeof tx.job?.findUnique === 'function') {
      const job = await tx.job.findUnique({
        where: { id: jobId },
        select: { id: true, jobNumber: true },
      });
      if (job) {
        jobNumberSnapshot = job.jobNumber;
      } else if (!jobNumberSnapshot) {
        throw new AppError('Referenced job not found', 404);
      }
    }

    const created = await tx.fuelRecord.create({
      data: {
        machineryId: machineSnapshot.machineryId,
        machineryNameSnapshot: machineSnapshot.machineryNameSnapshot,
        machineCodeSnapshot: machineSnapshot.machineCodeSnapshot,
        jobId,
        jobNumberSnapshot,
        quantityLitres: toFixedDecimal(quantity),
        pricePerLitre: toFixedDecimal(pricePerLitre),
        totalCost: toFixedDecimal(totalCost),
        fuelDate: payload.fuelDate ? new Date(payload.fuelDate) : new Date(),
        supplier: payload.supplier || null,
        meterReading: payload.meterReading != null ? toFixedDecimal(payload.meterReading) : null,
        recordedById: user.id,
        notes: payload.notes || null,
      },
      include: {
        recordedBy: { select: { id: true, name: true, role: true } },
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'FUEL_RECORDED',
        entityType: 'FuelRecord',
        entityId: created.id,
        newValue: {
          machineryId: created.machineryId,
          quantityLitres: created.quantityLitres.toString(),
          pricePerLitre: created.pricePerLitre.toString(),
          totalCost: created.totalCost.toString(),
        },
        ipAddress: ipAddress || null,
      },
    });

    return created;
  });

  const alertLitresThreshold = Number(process.env.FUEL_ALERT_LITRES_THRESHOLD || 100);
  if (Number.isFinite(alertLitresThreshold) && Number(fuelRecord.quantityLitres) >= alertLitresThreshold) {
    await notificationService.safeNotify(async () => {
      await notificationService.notifyRole(['OWNER', 'MANAGER'], {
        title: 'High fuel consumption recorded',
        message: `${fuelRecord.quantityLitres}L (₹${fuelRecord.totalCost}) logged for ${fuelRecord.machineryNameSnapshot}.`,
        type: 'WARNING',
        category: 'FUEL',
        actionUrl: '/manager/fuel',
        dedupeKey: `fuel-alert:${fuelRecord.id}`,
      });
    });
  }

  return fuelRecord;
}

function buildFuelWhere(user, query = {}) {
  const andConditions = [];

  if (user.role === 'OPERATOR') {
    andConditions.push({ recordedById: user.id });
  }
  if (query.machineryId) {
    andConditions.push({ machineryId: query.machineryId });
  }
  if (query.jobId) {
    andConditions.push({ jobId: query.jobId });
  }
  if (query.fromDate || query.toDate) {
    const dateFilter = {};
    if (query.fromDate) dateFilter.gte = new Date(query.fromDate);
    if (query.toDate) {
      const end = new Date(query.toDate);
      end.setHours(23, 59, 59, 999);
      dateFilter.lte = end;
    }
    andConditions.push({ fuelDate: dateFilter });
  }
  if (query.search) {
    andConditions.push({
      OR: [
        { machineryNameSnapshot: { contains: query.search, mode: 'insensitive' } },
        { machineCodeSnapshot: { contains: query.search, mode: 'insensitive' } },
        { supplier: { contains: query.search, mode: 'insensitive' } },
        { jobNumberSnapshot: { contains: query.search, mode: 'insensitive' } },
      ],
    });
  }

  return andConditions.length > 0 ? { AND: andConditions } : {};
}

export async function listFuelRecords({ user, query }) {
  const { page, limit, skip } = parsePagination(query);
  const where = buildFuelWhere(user, query);
  const orderBy = { [query.sortBy || 'fuelDate']: query.sortOrder || 'desc' };

  const [records, total] = await Promise.all([
    prisma.fuelRecord.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        recordedBy: { select: { id: true, name: true, role: true } },
      },
    }),
    prisma.fuelRecord.count({ where }),
  ]);

  return {
    records,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getFuelRecordById({ id, user }) {
  const record = await prisma.fuelRecord.findUnique({
    where: { id },
    include: {
      recordedBy: { select: { id: true, name: true, role: true } },
    },
  });

  if (!record) {
    throw new AppError('Fuel record not found', 404);
  }

  if (user.role === 'OPERATOR' && record.recordedById !== user.id) {
    throw new AppError('You are not authorized to view this fuel record', 403);
  }

  return record;
}

export async function getMachineryFuelHistory({ machineryId, user }) {
  const where = {
    machineryId,
    ...(user.role === 'OPERATOR' ? { recordedById: user.id } : {}),
  };

  const [records, agg] = await Promise.all([
    prisma.fuelRecord.findMany({
      where,
      orderBy: { fuelDate: 'desc' },
      include: {
        recordedBy: { select: { id: true, name: true, role: true } },
      },
    }),
    prisma.fuelRecord.aggregate({
      where,
      _sum: { quantityLitres: true, totalCost: true },
      _count: { id: true },
    }),
  ]);

  return {
    machineryId,
    totalEntries: agg._count.id,
    totalLitres: toFixedDecimal(agg._sum.quantityLitres || 0),
    totalCost: toFixedDecimal(agg._sum.totalCost || 0),
    records,
  };
}

export async function getFuelSummary({ user, query }) {
  const where = buildFuelWhere(user, query);

  const [agg, byMachineRaw] = await Promise.all([
    prisma.fuelRecord.aggregate({
      where,
      _sum: { quantityLitres: true, totalCost: true },
      _avg: { pricePerLitre: true },
      _count: { id: true },
    }),
    prisma.fuelRecord.groupBy({
      by: ['machineryId', 'machineryNameSnapshot', 'machineCodeSnapshot'],
      where,
      _sum: { quantityLitres: true, totalCost: true },
      _count: { id: true },
      orderBy: { _sum: { totalCost: 'desc' } },
    }),
  ]);

  const byMachinery = byMachineRaw.map((row) => ({
    machineryId: row.machineryId,
    machineryName: row.machineryNameSnapshot,
    machineCode: row.machineCodeSnapshot,
    entries: row._count.id,
    totalLitres: toFixedDecimal(row._sum.quantityLitres || 0),
    totalCost: toFixedDecimal(row._sum.totalCost || 0),
  }));

  return {
    totalEntries: agg._count.id,
    totalLitres: toFixedDecimal(agg._sum.quantityLitres || 0),
    totalCost: toFixedDecimal(agg._sum.totalCost || 0),
    averagePricePerLitre: toFixedDecimal(agg._avg.pricePerLitre || 0),
    byMachinery,
  };
}
