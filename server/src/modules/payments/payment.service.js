import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import * as notificationService from '../notifications/notification.service.js';
import { resolveFarmerProfileIdForUser } from '../invoices/jobIntegration.service.js';

function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function toFixedMoney(value) {
  return roundCurrency(value).toFixed(2);
}

async function generateUniquePaymentNumber(tx) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('payment_number_seq'))`;
  const year = new Date().getFullYear();
  const prefix = `PAY-${year}-`;

  const latest = await tx.payment.findFirst({
    where: { paymentNumber: { startsWith: prefix } },
    orderBy: { paymentNumber: 'desc' },
    select: { paymentNumber: true },
  });

  let nextSeq = 1;
  if (latest?.paymentNumber) {
    const parts = latest.paymentNumber.split('-');
    const parsed = Number.parseInt(parts[2], 10);
    if (!Number.isNaN(parsed)) {
      nextSeq = parsed + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

async function buildFarmerInvoiceScope(user) {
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

async function assertInvoiceOwnershipForUser(invoice, user) {
  if (!invoice) {
    throw new AppError('Invoice not found', 404);
  }

  if (user.role === 'FARMER') {
    const profileId = await resolveFarmerProfileIdForUser(user.id);
    const owns =
      invoice.farmerUserId === user.id ||
      invoice.farmerId === user.id ||
      (profileId && invoice.farmerId === profileId);
    if (!owns) {
      throw new AppError('You are not authorized to access payments for this invoice', 403);
    }
  }
}

export async function recordPayment({ payload, user, ipAddress }) {
  const paymentAmount = roundCurrency(payload.amount);
  if (paymentAmount <= 0) {
    throw new AppError('Payment amount must be greater than 0', 400);
  }

  const cleanRef = payload.paymentReference?.trim() || null;

  const result = await prisma.$transaction(async (tx) => {
    if (payload.idempotencyKey) {
      const existingByKey = await tx.payment.findUnique({
        where: { idempotencyKey: payload.idempotencyKey },
      });
      if (existingByKey) {
        throw new AppError('Duplicate payment submission detected (idempotency key)', 409);
      }
    }

    // Lock the invoice row to prevent concurrent payment race conditions
    await tx.$queryRaw`SELECT id FROM "Invoice" WHERE id = ${payload.invoiceId} FOR UPDATE`;

    const invoice = await tx.invoice.findUnique({
      where: { id: payload.invoiceId },
    });

    if (!invoice) {
      throw new AppError('Invoice not found', 404);
    }

    if (invoice.status === 'CANCELLED') {
      throw new AppError('Cannot record payment against a cancelled invoice', 409);
    }

    if (invoice.status === 'DRAFT') {
      throw new AppError('Issue the invoice before recording payments', 409);
    }

    if (invoice.status === 'PAID' || roundCurrency(invoice.balanceAmount) <= 0) {
      throw new AppError('Invoice is already fully paid', 409);
    }

    if (cleanRef) {
      const duplicateRef = await tx.payment.findFirst({
        where: {
          invoiceId: invoice.id,
          paymentMethod: payload.paymentMethod,
          paymentReference: cleanRef,
        },
        select: { id: true, paymentNumber: true },
      });
      if (duplicateRef) {
        throw new AppError(
          `Duplicate payment reference (${cleanRef}) already recorded as ${duplicateRef.paymentNumber}`,
          409
        );
      }
    }

    const existingSumAgg = await tx.payment.aggregate({
      where: { invoiceId: invoice.id },
      _sum: { amount: true },
    });

    const currentPaid = roundCurrency(existingSumAgg._sum.amount || 0);
    const invoiceTotal = roundCurrency(invoice.totalAmount);
    const currentBalance = roundCurrency(invoiceTotal - currentPaid);

    if (paymentAmount > currentBalance) {
      throw new AppError(
        `Payment amount (${toFixedMoney(paymentAmount)}) exceeds remaining invoice balance (${toFixedMoney(currentBalance)})`,
        409
      );
    }

    const paymentNumber = await generateUniquePaymentNumber(tx);

    const payment = await tx.payment.create({
      data: {
        paymentNumber,
        invoiceId: invoice.id,
        amount: toFixedMoney(paymentAmount),
        paymentMethod: payload.paymentMethod,
        paymentReference: cleanRef,
        idempotencyKey: payload.idempotencyKey || null,
        paidAt: payload.paidAt ? new Date(payload.paidAt) : new Date(),
        recordedById: user.id,
        notes: payload.notes || null,
      },
      include: {
        recordedBy: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    const newPaidAmount = roundCurrency(currentPaid + paymentAmount);
    const newBalanceAmount = roundCurrency(Math.max(0, invoiceTotal - newPaidAmount));
    const newStatus = newBalanceAmount <= 0 ? 'PAID' : 'PARTIALLY_PAID';

    const updatedInvoice = await tx.invoice.update({
      where: { id: invoice.id },
      data: {
        paidAmount: toFixedMoney(newPaidAmount),
        balanceAmount: toFixedMoney(newBalanceAmount),
        status: newStatus,
      },
      select: {
        id: true,
        invoiceNumber: true,
        totalAmount: true,
        paidAmount: true,
        balanceAmount: true,
        status: true,
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'PAYMENT_RECORDED',
        entityType: 'Payment',
        entityId: payment.id,
        oldValue: {
          invoiceId: invoice.id,
          paidAmount: toFixedMoney(currentPaid),
          balanceAmount: toFixedMoney(currentBalance),
          invoiceStatus: invoice.status,
        },
        newValue: {
          paymentNumber: payment.paymentNumber,
          amount: payment.amount.toString(),
          paymentMethod: payment.paymentMethod,
          paidAmount: updatedInvoice.paidAmount.toString(),
          balanceAmount: updatedInvoice.balanceAmount.toString(),
          invoiceStatus: updatedInvoice.status,
        },
        ipAddress: ipAddress || null,
      },
    });

    return {
      payment,
      invoice: updatedInvoice,
    };
  });

  await notificationService.safeNotify(async () => {
    const { payment, invoice: updatedInvoice } = result;
    const farmerUserId = updatedInvoice.farmerUserId || updatedInvoice.farmerId;
    if (farmerUserId) {
      await notificationService.createNotification({
        userId: farmerUserId,
        title: updatedInvoice.status === 'PAID' ? 'Invoice fully paid' : 'Payment received',
        message: `Payment ${payment.paymentNumber} of ₹${payment.amount} for invoice ${updatedInvoice.invoiceNumber} has been recorded.`,
        type: 'SUCCESS',
        category: 'PAYMENT',
        actionUrl: `/farmer/invoices/${updatedInvoice.id}`,
        dedupeKey: `payment-farmer:${payment.id}`,
      });
    }
    await notificationService.notifyRole(['OWNER', 'MANAGER'], {
      title: 'Payment recorded',
      message: `₹${payment.amount} received via ${payment.paymentMethod} for ${updatedInvoice.invoiceNumber}.`,
      type: 'SUCCESS',
      category: 'PAYMENT',
      actionUrl: '/owner/payments',
      dedupeKey: `payment-staff:${payment.id}`,
    });
  });

  return result;
}

export async function listPayments({ user, query }) {
  const { page, limit, skip } = parsePagination(query);
  const farmerScope = await buildFarmerInvoiceScope(user);

  const andConditions = [];
  if (farmerScope) {
    andConditions.push({ invoice: farmerScope });
  }
  if (query.paymentMethod) {
    andConditions.push({ paymentMethod: query.paymentMethod });
  }
  if (query.invoiceId) {
    andConditions.push({ invoiceId: query.invoiceId });
  }
  if (query.fromDate || query.toDate) {
    const paidAtFilter = {};
    if (query.fromDate) paidAtFilter.gte = new Date(query.fromDate);
    if (query.toDate) {
      const end = new Date(query.toDate);
      end.setHours(23, 59, 59, 999);
      paidAtFilter.lte = end;
    }
    andConditions.push({ paidAt: paidAtFilter });
  }
  if (query.search) {
    andConditions.push({
      OR: [
        { paymentNumber: { contains: query.search, mode: 'insensitive' } },
        { paymentReference: { contains: query.search, mode: 'insensitive' } },
        { invoice: { invoiceNumber: { contains: query.search, mode: 'insensitive' } } },
        { invoice: { farmerNameSnapshot: { contains: query.search, mode: 'insensitive' } } },
      ],
    });
  }

  const where = andConditions.length > 0 ? { AND: andConditions } : {};
  const orderBy = { [query.sortBy || 'paidAt']: query.sortOrder || 'desc' };

  const [payments, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        invoice: {
          select: {
            id: true,
            invoiceNumber: true,
            farmerId: true,
            farmerNameSnapshot: true,
            totalAmount: true,
            paidAmount: true,
            balanceAmount: true,
            status: true,
          },
        },
        recordedBy: {
          select: { id: true, name: true, role: true },
        },
      },
    }),
    prisma.payment.count({ where }),
  ]);

  return {
    payments,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getPaymentById({ id, user }) {
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: {
      invoice: true,
      recordedBy: {
        select: { id: true, name: true, role: true },
      },
    },
  });

  if (!payment) {
    throw new AppError('Payment not found', 404);
  }

  await assertInvoiceOwnershipForUser(payment.invoice, user);
  return payment;
}

export async function getPaymentsByInvoice({ invoiceId, user }) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    select: {
      id: true,
      invoiceNumber: true,
      farmerId: true,
      farmerUserId: true,
      totalAmount: true,
      paidAmount: true,
      balanceAmount: true,
      status: true,
    },
  });

  await assertInvoiceOwnershipForUser(invoice, user);

  const payments = await prisma.payment.findMany({
    where: { invoiceId },
    orderBy: { paidAt: 'desc' },
    include: {
      recordedBy: {
        select: { id: true, name: true, role: true },
      },
    },
  });

  return { invoice, payments };
}

export async function getOutstandingInvoices({ user, query }) {
  const { page, limit, skip } = parsePagination(query);
  const farmerScope = await buildFarmerInvoiceScope(user);

  const andConditions = [
    { status: { in: ['ISSUED', 'PARTIALLY_PAID', 'OVERDUE'] } },
    { balanceAmount: { gt: 0 } },
  ];

  if (farmerScope) {
    andConditions.push(farmerScope);
  }

  if (query.search) {
    andConditions.push({
      OR: [
        { invoiceNumber: { contains: query.search, mode: 'insensitive' } },
        { farmerNameSnapshot: { contains: query.search, mode: 'insensitive' } },
        { machineryNameSnapshot: { contains: query.search, mode: 'insensitive' } },
      ],
    });
  }

  const where = { AND: andConditions };

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ dueDate: 'asc' }, { issuedAt: 'asc' }],
    }),
    prisma.invoice.count({ where }),
  ]);

  return {
    invoices,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getPaymentSummary({ user }) {
  const farmerScope = await buildFarmerInvoiceScope(user);

  const paymentWhere = farmerScope ? { invoice: farmerScope } : {};
  const invoiceWhere = farmerScope
    ? { AND: [farmerScope, { status: { not: 'CANCELLED' } }] }
    : { status: { not: 'CANCELLED' } };

  const [paymentAgg, paymentCount, invoiceAgg, methodGroups, outstandingCount] = await Promise.all([
    prisma.payment.aggregate({
      where: paymentWhere,
      _sum: { amount: true },
    }),
    prisma.payment.count({ where: paymentWhere }),
    prisma.invoice.aggregate({
      where: invoiceWhere,
      _sum: { balanceAmount: true, totalAmount: true },
    }),
    prisma.payment.groupBy({
      by: ['paymentMethod'],
      where: paymentWhere,
      _sum: { amount: true },
      _count: { paymentMethod: true },
    }),
    prisma.invoice.count({
      where: {
        ...(farmerScope || {}),
        status: { in: ['ISSUED', 'PARTIALLY_PAID', 'OVERDUE'] },
        balanceAmount: { gt: 0 },
      },
    }),
  ]);

  const byMethod = methodGroups.reduce((acc, row) => {
    acc[row.paymentMethod] = {
      count: row._count.paymentMethod,
      total: toFixedMoney(row._sum.amount || 0),
    };
    return acc;
  }, {});

  return {
    totalPayments: paymentCount,
    totalCollected: toFixedMoney(paymentAgg._sum.amount || 0),
    totalOutstanding: toFixedMoney(invoiceAgg._sum.balanceAmount || 0),
    outstandingInvoices: outstandingCount,
    byMethod,
  };
}
