import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import * as notificationService from '../notifications/notification.service.js';
import {
  resolveFarmerProfileIdForUser,
  resolveVerifiedJobForInvoicing,
} from './jobIntegration.service.js';

function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function toFixedMoney(value) {
  return roundCurrency(value).toFixed(2);
}

const ALLOWED_STATUS_TRANSITIONS = {
  DRAFT: ['ISSUED', 'CANCELLED'],
  ISSUED: ['OVERDUE', 'CANCELLED'],
  OVERDUE: ['CANCELLED'],
  PARTIALLY_PAID: [],
  PAID: [],
  CANCELLED: [],
};

async function generateUniqueInvoiceNumber(tx) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('invoice_number_seq'))`;
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;

  const latest = await tx.invoice.findFirst({
    where: {
      invoiceNumber: { startsWith: prefix },
    },
    orderBy: { invoiceNumber: 'desc' },
    select: { invoiceNumber: true },
  });

  let nextSeq = 1;
  if (latest?.invoiceNumber) {
    const parts = latest.invoiceNumber.split('-');
    const parsed = Number.parseInt(parts[2], 10);
    if (!Number.isNaN(parsed)) {
      nextSeq = parsed + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

export async function generateInvoice({ jobId, user, payload, ipAddress }) {
  const verifiedJob = await resolveVerifiedJobForInvoicing(jobId, payload.jobContext);

  const primaryQuantity = roundCurrency(verifiedJob.quantity);
  const primaryUnitRate = roundCurrency(verifiedJob.unitRate);
  const primaryLineTotal = roundCurrency(primaryQuantity * primaryUnitRate);

  const lineItems = [
    {
      description: `${verifiedJob.machineryName} — Field Service (${verifiedJob.jobNumber})`,
      quantity: primaryQuantity,
      unit: verifiedJob.unit,
      unitRate: primaryUnitRate,
      total: primaryLineTotal,
    },
    ...(payload.additionalItems || []).map((item) => {
      const qty = roundCurrency(item.quantity);
      const rate = roundCurrency(item.unitRate);
      return {
        description: item.description,
        quantity: qty,
        unit: item.unit,
        unitRate: rate,
        total: roundCurrency(qty * rate),
      };
    }),
  ];

  const subtotal = roundCurrency(lineItems.reduce((sum, item) => sum + item.total, 0));
  const discount = roundCurrency(payload.discount ?? 0);

  if (discount > subtotal) {
    throw new AppError('Discount cannot exceed invoice subtotal', 400);
  }

  const taxRate = roundCurrency(payload.taxRate ?? 0);
  const taxableAmount = roundCurrency(subtotal - discount);
  const taxAmount = roundCurrency((taxableAmount * taxRate) / 100);
  const totalAmount = roundCurrency(taxableAmount + taxAmount);

  const invoice = await prisma.$transaction(async (tx) => {
    const existingActive = await tx.invoice.findFirst({
      where: {
        jobId: verifiedJob.id,
        status: { not: 'CANCELLED' },
      },
      select: { id: true, invoiceNumber: true },
    });

    if (existingActive) {
      throw new AppError(
        `An active invoice (${existingActive.invoiceNumber}) already exists for this job`,
        409
      );
    }

    const invoiceNumber = await generateUniqueInvoiceNumber(tx);

    const created = await tx.invoice.create({
      data: {
        invoiceNumber,
        jobId: verifiedJob.id,
        bookingId: verifiedJob.bookingId,
        farmerId: verifiedJob.farmerId,
        farmerUserId: verifiedJob.farmerUserId,
        machineryId: verifiedJob.machineryId,
        farmerNameSnapshot: verifiedJob.farmerName,
        farmerPhoneSnapshot: verifiedJob.farmerPhone,
        farmerVillageSnapshot: verifiedJob.farmerVillage,
        jobNumberSnapshot: verifiedJob.jobNumber,
        machineryNameSnapshot: verifiedJob.machineryName,
        completedAreaSnapshot: toFixedMoney(verifiedJob.completedArea),
        areaUnitSnapshot: verifiedJob.areaUnit,
        subtotal: toFixedMoney(subtotal),
        discount: toFixedMoney(discount),
        taxRate: toFixedMoney(taxRate),
        taxAmount: toFixedMoney(taxAmount),
        totalAmount: toFixedMoney(totalAmount),
        paidAmount: '0.00',
        balanceAmount: toFixedMoney(totalAmount),
        status: payload.status || 'ISSUED',
        dueDate: payload.dueDate ? new Date(payload.dueDate) : null,
        notes: payload.notes || null,
        createdById: user.id,
        items: {
          create: lineItems.map((item) => ({
            description: item.description,
            quantity: toFixedMoney(item.quantity),
            unit: item.unit,
            unitRate: toFixedMoney(item.unitRate),
            total: toFixedMoney(item.total),
          })),
        },
      },
      include: {
        items: true,
        createdBy: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'INVOICE_GENERATED',
        entityType: 'Invoice',
        entityId: created.id,
        newValue: {
          invoiceNumber: created.invoiceNumber,
          jobId: created.jobId,
          totalAmount: created.totalAmount.toString(),
          status: created.status,
        },
        ipAddress: ipAddress || null,
      },
    });

    return created;
  });

  await notificationService.safeNotify(async () => {
    const farmerUserId = invoice.farmerUserId || invoice.farmerId;
    if (farmerUserId) {
      await notificationService.createNotification({
        userId: farmerUserId,
        title: 'New invoice issued',
        message: `Invoice ${invoice.invoiceNumber} for ₹${invoice.totalAmount} has been issued.`,
        type: 'INFO',
        category: 'INVOICE',
        actionUrl: `/farmer/invoices/${invoice.id}`,
        dedupeKey: `invoice-created-farmer:${invoice.id}`,
      });
    }
    await notificationService.notifyRole('OWNER', {
      title: 'Invoice generated',
      message: `Invoice ${invoice.invoiceNumber} (₹${invoice.totalAmount}) generated for ${invoice.farmerNameSnapshot}.`,
      type: 'INFO',
      category: 'INVOICE',
      actionUrl: `/owner/invoices/${invoice.id}`,
      dedupeKey: `invoice-created-owner:${invoice.id}`,
    });
  });

  return invoice;
}

async function buildFarmerScopeFilter(user) {
  if (user.role !== 'FARMER') {
    return null;
  }

  const profileId = await resolveFarmerProfileIdForUser(user.id);
  if (profileId) {
    return {
      OR: [{ farmerUserId: user.id }, { farmerId: profileId }],
    };
  }

  return {
    OR: [{ farmerUserId: user.id }, { farmerId: user.id }],
  };
}

export async function listInvoices({ user, query }) {
  const { page, limit, skip } = parsePagination(query);
  const farmerScope = await buildFarmerScopeFilter(user);

  const andConditions = [];
  if (farmerScope) {
    andConditions.push(farmerScope);
  }

  if (query.status) {
    andConditions.push({ status: query.status });
  }

  if (query.farmerId && user.role !== 'FARMER') {
    andConditions.push({ farmerId: query.farmerId });
  }

  if (query.jobId) {
    andConditions.push({ jobId: query.jobId });
  }

  if (query.fromDate || query.toDate) {
    const issuedAtFilter = {};
    if (query.fromDate) {
      issuedAtFilter.gte = new Date(query.fromDate);
    }
    if (query.toDate) {
      const end = new Date(query.toDate);
      end.setHours(23, 59, 59, 999);
      issuedAtFilter.lte = end;
    }
    andConditions.push({ issuedAt: issuedAtFilter });
  }

  if (query.search) {
    andConditions.push({
      OR: [
        { invoiceNumber: { contains: query.search, mode: 'insensitive' } },
        { farmerNameSnapshot: { contains: query.search, mode: 'insensitive' } },
        { jobNumberSnapshot: { contains: query.search, mode: 'insensitive' } },
        { machineryNameSnapshot: { contains: query.search, mode: 'insensitive' } },
      ],
    });
  }

  const where = andConditions.length > 0 ? { AND: andConditions } : {};

  const orderBy = {
    [query.sortBy || 'issuedAt']: query.sortOrder || 'desc',
  };

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        items: true,
        createdBy: {
          select: { id: true, name: true, role: true },
        },
      },
    }),
    prisma.invoice.count({ where }),
  ]);

  return {
    invoices,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getInvoiceSummary({ user }) {
  const farmerScope = await buildFarmerScopeFilter(user);
  const where = farmerScope ? { AND: [farmerScope, { status: { not: 'CANCELLED' } }] } : { status: { not: 'CANCELLED' } };

  const [aggregate, overdueCount, totalCount, statusGroups] = await Promise.all([
    prisma.invoice.aggregate({
      where,
      _sum: {
        totalAmount: true,
        paidAmount: true,
        balanceAmount: true,
      },
    }),
    prisma.invoice.count({
      where: farmerScope ? { AND: [farmerScope, { status: 'OVERDUE' }] } : { status: 'OVERDUE' },
    }),
    prisma.invoice.count({
      where: farmerScope || {},
    }),
    prisma.invoice.groupBy({
      by: ['status'],
      where: farmerScope || {},
      _count: { status: true },
    }),
  ]);

  const statusCounts = statusGroups.reduce((acc, row) => {
    acc[row.status] = row._count.status;
    return acc;
  }, {});

  return {
    totalInvoices: totalCount,
    overdueInvoices: overdueCount,
    totalInvoiced: toFixedMoney(aggregate._sum.totalAmount || 0),
    totalCollected: toFixedMoney(aggregate._sum.paidAmount || 0),
    totalOutstanding: toFixedMoney(aggregate._sum.balanceAmount || 0),
    statusCounts,
  };
}

export async function listFarmersForInvoicing() {
  if (typeof prisma.farmerProfile?.findMany === 'function') {
    const profiles = await prisma.farmerProfile.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, isActive: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return profiles
      .filter((p) => p.user?.isActive !== false)
      .map((p) => ({
        farmerId: p.id,
        farmerUserId: p.userId,
        name: p.user?.name || 'Farmer',
        email: p.user?.email || null,
        phone: p.user?.phone || null,
        village: p.village || null,
      }));
  }

  const users = await prisma.user.findMany({
    where: { role: 'FARMER', isActive: true },
    orderBy: { name: 'asc' },
    select: { id: true, name: true, email: true, phone: true },
  });

  return users.map((u) => ({
    farmerId: u.id,
    farmerUserId: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone || null,
    village: null,
  }));
}

export async function listMachineryForInvoicing() {
  if (typeof prisma.machinery?.findMany === 'function') {
    const machines = await prisma.machinery.findMany({
      where: { status: { not: 'INACTIVE' } },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        machineCode: true,
        acreageRate: true,
        hourlyRate: true,
      },
    });
    return machines.map((m) => ({
      machineryId: m.id,
      name: m.name,
      machineCode: m.machineCode || null,
      acreageRate: m.acreageRate != null ? Number(m.acreageRate) : null,
      hourlyRate: m.hourlyRate != null ? Number(m.hourlyRate) : null,
    }));
  }

  const [maintRows, fuelRows, invRows] = await Promise.all([
    prisma.maintenanceRecord.findMany({
      distinct: ['machineryId'],
      select: { machineryId: true, machineryNameSnapshot: true, machineCodeSnapshot: true },
    }),
    prisma.fuelRecord.findMany({
      distinct: ['machineryId'],
      select: { machineryId: true, machineryNameSnapshot: true, machineCodeSnapshot: true },
    }),
    prisma.invoice.findMany({
      where: { machineryNameSnapshot: { not: null } },
      distinct: ['machineryNameSnapshot'],
      select: { machineryId: true, machineryNameSnapshot: true },
    }),
  ]);

  const byKey = new Map();
  for (const row of [...maintRows, ...fuelRows]) {
    if (row.machineryNameSnapshot && !byKey.has(row.machineryNameSnapshot)) {
      byKey.set(row.machineryNameSnapshot, {
        machineryId: row.machineryId,
        name: row.machineryNameSnapshot,
        machineCode: row.machineCodeSnapshot || null,
      });
    }
  }
  for (const row of invRows) {
    if (row.machineryNameSnapshot && !byKey.has(row.machineryNameSnapshot)) {
      byKey.set(row.machineryNameSnapshot, {
        machineryId: row.machineryId || row.machineryNameSnapshot,
        name: row.machineryNameSnapshot,
        machineCode: null,
      });
    }
  }

  return Array.from(byKey.values()).sort((a, b) => a.name.localeCompare(b.name));
}

async function assertInvoiceAccess(invoice, user) {
  if (!invoice) {
    throw new AppError('Invoice not found', 404);
  }

  if (user.role === 'FARMER') {
    const profileId = await resolveFarmerProfileIdForUser(user.id);
    const ownsInvoice =
      invoice.farmerUserId === user.id ||
      invoice.farmerId === user.id ||
      (profileId && invoice.farmerId === profileId);

    if (!ownsInvoice) {
      throw new AppError('You are not authorized to access this invoice', 403);
    }
  }
}

export async function getInvoiceById({ id, user }) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      items: true,
      createdBy: {
        select: { id: true, name: true, role: true },
      },
    },
  });

  await assertInvoiceAccess(invoice, user);
  await notificationService.safeNotify(async () => {
    const farmerUserId = invoice.farmerUserId || invoice.farmerId;
    if (farmerUserId) {
      await notificationService.createNotification({
        userId: farmerUserId,
        title: 'New invoice issued',
        message: `Invoice ${invoice.invoiceNumber} for ₹${invoice.totalAmount} has been issued.`,
        type: 'INFO',
        category: 'INVOICE',
        actionUrl: `/farmer/invoices/${invoice.id}`,
        dedupeKey: `invoice-created-farmer:${invoice.id}`,
      });
    }
    await notificationService.notifyRole('OWNER', {
      title: 'Invoice generated',
      message: `Invoice ${invoice.invoiceNumber} (₹${invoice.totalAmount}) generated for ${invoice.farmerNameSnapshot}.`,
      type: 'INFO',
      category: 'INVOICE',
      actionUrl: `/owner/invoices/${invoice.id}`,
      dedupeKey: `invoice-created-owner:${invoice.id}`,
    });
  });

  return invoice;
}

export async function getInvoiceItems({ id, user }) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { items: true },
  });

  await assertInvoiceAccess(invoice, user);
  return invoice.items;
}

export async function getInvoicePayments({ id, user }) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    select: {
      id: true,
      farmerId: true,
      farmerUserId: true,
    },
  });

  await assertInvoiceAccess(invoice, user);

  if (typeof prisma.payment?.findMany === 'function') {
    return prisma.payment.findMany({
      where: { invoiceId: id },
      orderBy: { paidAt: 'desc' },
    });
  }

  return [];
}

export async function updateInvoiceStatus({ id, status, reason, user, ipAddress }) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.invoice.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new AppError('Invoice not found', 404);
    }

    if (existing.status === status) {
      return tx.invoice.findUnique({
        where: { id },
        include: { items: true },
      });
    }

    const allowedNext = ALLOWED_STATUS_TRANSITIONS[existing.status] || [];
    if (!allowedNext.includes(status)) {
      throw new AppError(
        `Invalid invoice status transition from ${existing.status} to ${status}`,
        409
      );
    }

    if (status === 'CANCELLED' && Number(existing.paidAmount) > 0) {
      throw new AppError('Cannot cancel an invoice that already has recorded payments', 409);
    }

    const updated = await tx.invoice.update({
      where: { id },
      data: {
        status,
        notes: reason
          ? existing.notes
            ? `${existing.notes}\n[Status -> ${status}]: ${reason}`
            : `[Status -> ${status}]: ${reason}`
          : existing.notes,
      },
      include: {
        items: true,
        createdBy: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'INVOICE_STATUS_UPDATED',
        entityType: 'Invoice',
        entityId: updated.id,
        oldValue: { status: existing.status },
        newValue: { status: updated.status, reason: reason || null },
        ipAddress: ipAddress || null,
      },
    });

    return updated;
  });
}

export async function updateInvoice({ id, payload, user, ipAddress }) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.invoice.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existing) {
      throw new AppError('Invoice not found', 404);
    }

    if (!['DRAFT', 'ISSUED'].includes(existing.status) || Number(existing.paidAmount) > 0) {
      throw new AppError(
        'Only unpaid DRAFT or ISSUED invoices can be edited',
        409
      );
    }

    const subtotal = roundCurrency(existing.subtotal);
    const discount =
      payload.discount !== undefined ? roundCurrency(payload.discount) : roundCurrency(existing.discount);

    if (discount > subtotal) {
      throw new AppError('Discount cannot exceed invoice subtotal', 400);
    }

    const taxRate =
      payload.taxRate !== undefined ? roundCurrency(payload.taxRate) : roundCurrency(existing.taxRate);
    const taxableAmount = roundCurrency(subtotal - discount);
    const taxAmount = roundCurrency((taxableAmount * taxRate) / 100);
    const totalAmount = roundCurrency(taxableAmount + taxAmount);

    const updated = await tx.invoice.update({
      where: { id },
      data: {
        discount: toFixedMoney(discount),
        taxRate: toFixedMoney(taxRate),
        taxAmount: toFixedMoney(taxAmount),
        totalAmount: toFixedMoney(totalAmount),
        balanceAmount: toFixedMoney(totalAmount),
        dueDate:
          payload.dueDate === undefined
            ? existing.dueDate
            : payload.dueDate
              ? new Date(payload.dueDate)
              : null,
        notes: payload.notes === undefined ? existing.notes : payload.notes,
      },
      include: {
        items: true,
        createdBy: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'INVOICE_UPDATED',
        entityType: 'Invoice',
        entityId: updated.id,
        oldValue: {
          discount: existing.discount.toString(),
          taxRate: existing.taxRate.toString(),
          totalAmount: existing.totalAmount.toString(),
          dueDate: existing.dueDate,
          notes: existing.notes,
        },
        newValue: {
          discount: updated.discount.toString(),
          taxRate: updated.taxRate.toString(),
          totalAmount: updated.totalAmount.toString(),
          dueDate: updated.dueDate,
          notes: updated.notes,
        },
        ipAddress: ipAddress || null,
      },
    });

    return updated;
  });
}

export async function deleteInvoice({ id, user, ipAddress }) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.invoice.findUnique({
      where: { id },
      select: {
        id: true,
        invoiceNumber: true,
        jobId: true,
        totalAmount: true,
        paidAmount: true,
      },
    });

    if (!existing) {
      throw new AppError('Invoice not found', 404);
    }

    if (Number(existing.paidAmount) > 0) {
      throw new AppError('Cannot delete an invoice that already has recorded payments', 409);
    }

    await tx.invoice.delete({
      where: { id },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'INVOICE_DELETED',
        entityType: 'Invoice',
        entityId: existing.id,
        oldValue: {
          invoiceNumber: existing.invoiceNumber,
          jobId: existing.jobId,
          totalAmount: existing.totalAmount.toString(),
        },
        ipAddress: ipAddress || null,
      },
    });

    return { id: existing.id, invoiceNumber: existing.invoiceNumber };
  });
}
