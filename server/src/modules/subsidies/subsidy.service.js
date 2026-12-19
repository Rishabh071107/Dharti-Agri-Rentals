import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import * as notificationService from '../notifications/notification.service.js';

const SUBSIDY_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'subsidies');
const MIME_TO_EXT = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function toFixedMoney(value) {
  return roundCurrency(value).toFixed(2);
}

const ALLOWED_TRANSITIONS = {
  DRAFT: ['SUBMITTED', 'REJECTED'],
  SUBMITTED: ['UNDER_REVIEW', 'APPROVED', 'REJECTED'],
  UNDER_REVIEW: ['APPROVED', 'REJECTED'],
  APPROVED: ['RECEIVED', 'REJECTED'],
  REJECTED: [],
  RECEIVED: [],
};

function computePendingAmount(app) {
  if (['REJECTED', 'RECEIVED'].includes(app.status)) {
    return '0.00';
  }
  const target = app.approvedAmount != null ? Number(app.approvedAmount) : Number(app.appliedAmount);
  const received = Number(app.receivedAmount || 0);
  return toFixedMoney(Math.max(0, target - received));
}

function enrichSubsidyRecord(app) {
  if (!app) return null;
  return {
    ...app,
    pendingAmount: computePendingAmount(app),
  };
}

async function generateUniqueApplicationNumber(tx) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('subsidy_number_seq'))`;
  const year = new Date().getFullYear();
  const prefix = `SUB-${year}-`;

  const latest = await tx.subsidyApplication.findFirst({
    where: { applicationNumber: { startsWith: prefix } },
    orderBy: { applicationNumber: 'desc' },
    select: { applicationNumber: true },
  });

  let nextSeq = 1;
  if (latest?.applicationNumber) {
    const parts = latest.applicationNumber.split('-');
    const parsed = Number.parseInt(parts[2], 10);
    if (!Number.isNaN(parsed)) {
      nextSeq = parsed + 1;
    }
  }

  return `${prefix}${String(nextSeq).padStart(4, '0')}`;
}

export async function createSubsidy({ payload, user, ipAddress }) {
  const eligibleCost = roundCurrency(payload.eligibleCost);
  let appliedAmount = payload.appliedAmount != null ? roundCurrency(payload.appliedAmount) : null;

  if (appliedAmount == null) {
    if (payload.subsidyPercentage != null) {
      appliedAmount = roundCurrency((eligibleCost * Number(payload.subsidyPercentage)) / 100);
    } else {
      throw new AppError('Provide either appliedAmount or subsidyPercentage', 400);
    }
  }

  if (appliedAmount <= 0 || appliedAmount > eligibleCost) {
    throw new AppError('Applied subsidy amount must be positive and cannot exceed eligible cost', 400);
  }

  const subsidy = await prisma.$transaction(async (tx) => {
    if (payload.invoiceId) {
      const inv = await tx.invoice.findUnique({
        where: { id: payload.invoiceId },
        select: { id: true },
      });
      if (!inv) {
        throw new AppError('Referenced invoice not found', 404);
      }
    }

    const applicationNumber = await generateUniqueApplicationNumber(tx);
    const status = payload.status || 'DRAFT';

    const created = await tx.subsidyApplication.create({
      data: {
        applicationNumber,
        externalReference: payload.externalReference || null,
        farmerId: payload.farmerId || null,
        farmerNameSnapshot: payload.farmerName || null,
        invoiceId: payload.invoiceId || null,
        machineryId: payload.machineryId || null,
        machineryNameSnapshot: payload.machineryName || null,
        schemeName: payload.schemeName,
        eligibleCost: toFixedMoney(eligibleCost),
        subsidyPercentage:
          payload.subsidyPercentage != null ? toFixedMoney(payload.subsidyPercentage) : null,
        appliedAmount: toFixedMoney(appliedAmount),
        approvedAmount: null,
        receivedAmount: '0.00',
        applicationDate: payload.applicationDate
          ? new Date(payload.applicationDate)
          : status === 'SUBMITTED'
            ? new Date()
            : null,
        status,
        documents: [],
        remarks: payload.remarks || null,
        createdById: user.id,
      },
      include: {
        createdBy: { select: { id: true, name: true, role: true } },
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'SUBSIDY_CREATED',
        entityType: 'SubsidyApplication',
        entityId: created.id,
        newValue: {
          applicationNumber: created.applicationNumber,
          schemeName: created.schemeName,
          appliedAmount: created.appliedAmount.toString(),
          status: created.status,
        },
        ipAddress: ipAddress || null,
      },
    });

    return enrichSubsidyRecord(created);
  });

  await notificationService.safeNotify(async () => {
    await notificationService.notifyRole(['OWNER', 'MANAGER'], {
      title: 'Subsidy application submitted',
      message: `Application ${subsidy.applicationNumber} (${subsidy.schemeName}) for ₹${subsidy.appliedAmount} submitted.`,
      type: 'INFO',
      category: 'SUBSIDY',
      actionUrl: '/owner/subsidies',
      dedupeKey: `subsidy-created:${subsidy.id}`,
    });
  });

  return subsidy;
}

export async function listSubsidies({ query }) {
  const { page, limit, skip } = parsePagination(query);
  const andConditions = [];

  if (query.status) {
    andConditions.push({ status: query.status });
  }
  if (query.machineryId) {
    andConditions.push({ machineryId: query.machineryId });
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
        { applicationNumber: { contains: query.search, mode: 'insensitive' } },
        { externalReference: { contains: query.search, mode: 'insensitive' } },
        { schemeName: { contains: query.search, mode: 'insensitive' } },
        { machineryNameSnapshot: { contains: query.search, mode: 'insensitive' } },
        { farmerNameSnapshot: { contains: query.search, mode: 'insensitive' } },
      ],
    });
  }

  const where = andConditions.length > 0 ? { AND: andConditions } : {};
  const orderBy = { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' };

  const [rows, total] = await Promise.all([
    prisma.subsidyApplication.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        createdBy: { select: { id: true, name: true, role: true } },
        invoice: { select: { id: true, invoiceNumber: true } },
      },
    }),
    prisma.subsidyApplication.count({ where }),
  ]);

  return {
    applications: rows.map(enrichSubsidyRecord),
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function getSubsidyById({ id }) {
  const app = await prisma.subsidyApplication.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true, role: true } },
      invoice: { select: { id: true, invoiceNumber: true, totalAmount: true } },
    },
  });

  if (!app) {
    throw new AppError('Subsidy application not found', 404);
  }

  return enrichSubsidyRecord(app);
}

export async function updateSubsidy({ id, payload, user, ipAddress }) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.subsidyApplication.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Subsidy application not found', 404);
    }

    if (!['DRAFT', 'SUBMITTED'].includes(existing.status)) {
      throw new AppError(
        `Cannot edit subsidy application in ${existing.status} status`,
        409
      );
    }

    const eligibleCost =
      payload.eligibleCost !== undefined
        ? roundCurrency(payload.eligibleCost)
        : roundCurrency(existing.eligibleCost);
    const appliedAmount =
      payload.appliedAmount !== undefined
        ? roundCurrency(payload.appliedAmount)
        : roundCurrency(existing.appliedAmount);

    if (appliedAmount > eligibleCost) {
      throw new AppError('Applied amount cannot exceed eligible cost', 400);
    }

    const updated = await tx.subsidyApplication.update({
      where: { id },
      data: {
        externalReference:
          payload.externalReference === undefined
            ? existing.externalReference
            : payload.externalReference,
        schemeName: payload.schemeName ?? existing.schemeName,
        eligibleCost: toFixedMoney(eligibleCost),
        subsidyPercentage:
          payload.subsidyPercentage === undefined
            ? existing.subsidyPercentage
            : payload.subsidyPercentage !== null
              ? toFixedMoney(payload.subsidyPercentage)
              : null,
        appliedAmount: toFixedMoney(appliedAmount),
        applicationDate:
          payload.applicationDate === undefined
            ? existing.applicationDate
            : payload.applicationDate
              ? new Date(payload.applicationDate)
              : null,
        remarks: payload.remarks === undefined ? existing.remarks : payload.remarks,
      },
      include: {
        createdBy: { select: { id: true, name: true, role: true } },
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'SUBSIDY_UPDATED',
        entityType: 'SubsidyApplication',
        entityId: updated.id,
        oldValue: {
          appliedAmount: existing.appliedAmount.toString(),
          schemeName: existing.schemeName,
        },
        newValue: {
          appliedAmount: updated.appliedAmount.toString(),
          schemeName: updated.schemeName,
        },
        ipAddress: ipAddress || null,
      },
    });

    return enrichSubsidyRecord(updated);
  });

  await notificationService.safeNotify(async () => {
    if (subsidy.status === 'APPROVED') {
      await notificationService.notifyRole(['OWNER', 'MANAGER'], {
        title: 'Subsidy approved (awaiting disbursement)',
        message: `Subsidy ${subsidy.applicationNumber} approved for ₹${subsidy.approvedAmount ?? subsidy.appliedAmount}. Funds not yet received.`,
        type: 'INFO',
        category: 'SUBSIDY',
        actionUrl: '/owner/subsidies',
        dedupeKey: `subsidy-status:${subsidy.id}:APPROVED`,
      });
    } else if (subsidy.status === 'REJECTED') {
      await notificationService.notifyRole(['OWNER', 'MANAGER'], {
        title: 'Subsidy application rejected',
        message: `Subsidy application ${subsidy.applicationNumber} was rejected.`,
        type: 'ERROR',
        category: 'SUBSIDY',
        actionUrl: '/owner/subsidies',
        dedupeKey: `subsidy-status:${subsidy.id}:REJECTED`,
      });
    } else if (subsidy.status === 'RECEIVED' || subsidy.status === 'PARTIALLY_RECEIVED') {
      await notificationService.notifyRole(['OWNER', 'MANAGER'], {
        title: 'Subsidy payment received',
        message: `₹${subsidy.receivedAmount} received for subsidy ${subsidy.applicationNumber}.`,
        type: 'SUCCESS',
        category: 'SUBSIDY',
        actionUrl: '/owner/subsidies',
        dedupeKey: `subsidy-status:${subsidy.id}:${subsidy.status}`,
      });
    }
  });

  return subsidy;
}

export async function updateSubsidyStatus({ id, payload, user, ipAddress }) {
  const subsidy = await prisma.$transaction(async (tx) => {
    const existing = await tx.subsidyApplication.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Subsidy application not found', 404);
    }

    const nextStatus = payload.status;
    if (user.role !== 'OWNER' && ['APPROVED', 'REJECTED', 'RECEIVED'].includes(nextStatus)) {
      throw new AppError(
        'Only OWNER can approve, reject, or mark a subsidy application as received',
        403
      );
    }

    if (nextStatus !== existing.status) {
      const allowed = ALLOWED_TRANSITIONS[existing.status] || [];
      if (!allowed.includes(nextStatus)) {
        throw new AppError(
          `Invalid subsidy status transition from ${existing.status} to ${nextStatus}`,
          409
        );
      }
    }

    let approvedAmount = existing.approvedAmount;
    let approvalDate = existing.approvalDate;
    let receivedAmount = existing.receivedAmount;
    let receivedDate = existing.receivedDate;
    let applicationDate = existing.applicationDate;

    if (nextStatus === 'SUBMITTED' && !applicationDate) {
      applicationDate = new Date();
    }

    if (nextStatus === 'APPROVED') {
      if (payload.approvedAmount == null && existing.approvedAmount == null) {
        throw new AppError('approvedAmount is required when approving a subsidy application', 400);
      }
      const nextApproved =
        payload.approvedAmount != null
          ? roundCurrency(payload.approvedAmount)
          : roundCurrency(existing.approvedAmount);
      if (nextApproved <= 0 || nextApproved > roundCurrency(existing.eligibleCost)) {
        throw new AppError('Approved amount must be positive and cannot exceed eligible cost', 400);
      }
      approvedAmount = toFixedMoney(nextApproved);
      approvalDate = payload.approvalDate ? new Date(payload.approvalDate) : new Date();
    }

    if (nextStatus === 'RECEIVED') {
      const existingApproved = roundCurrency(existing.approvedAmount ?? 0);
      if (existingApproved <= 0) {
        throw new AppError('Subsidy must have an approvedAmount before recording receipt', 409);
      }
      if (payload.receivedAmount == null) {
        throw new AppError('receivedAmount is required when marking subsidy as RECEIVED', 400);
      }
      const nextReceived = roundCurrency(payload.receivedAmount);
      if (nextReceived > existingApproved) {
        throw new AppError(
          `Received amount (${toFixedMoney(nextReceived)}) cannot exceed approved amount (${toFixedMoney(existingApproved)})`,
          409
        );
      }
      receivedAmount = toFixedMoney(nextReceived);
      receivedDate = payload.receivedDate ? new Date(payload.receivedDate) : new Date();
    }

    const updated = await tx.subsidyApplication.update({
      where: { id },
      data: {
        status: nextStatus,
        applicationDate,
        approvedAmount,
        approvalDate,
        receivedAmount,
        receivedDate,
        remarks: payload.remarks !== undefined ? payload.remarks : existing.remarks,
      },
      include: {
        createdBy: { select: { id: true, name: true, role: true } },
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'SUBSIDY_STATUS_UPDATED',
        entityType: 'SubsidyApplication',
        entityId: updated.id,
        oldValue: {
          status: existing.status,
          approvedAmount: existing.approvedAmount?.toString() || null,
          receivedAmount: existing.receivedAmount.toString(),
        },
        newValue: {
          status: updated.status,
          approvedAmount: updated.approvedAmount?.toString() || null,
          receivedAmount: updated.receivedAmount.toString(),
        },
        ipAddress: ipAddress || null,
      },
    });

    return enrichSubsidyRecord(updated);
  });

  await notificationService.safeNotify(async () => {
    if (subsidy.status === 'APPROVED') {
      await notificationService.notifyRole(['OWNER', 'MANAGER'], {
        title: 'Subsidy approved (awaiting disbursement)',
        message: `Subsidy ${subsidy.applicationNumber} approved for ₹${subsidy.approvedAmount ?? subsidy.appliedAmount}. Funds not yet received.`,
        type: 'INFO',
        category: 'SUBSIDY',
        actionUrl: '/owner/subsidies',
        dedupeKey: `subsidy-status:${subsidy.id}:APPROVED`,
      });
    } else if (subsidy.status === 'REJECTED') {
      await notificationService.notifyRole(['OWNER', 'MANAGER'], {
        title: 'Subsidy application rejected',
        message: `Subsidy application ${subsidy.applicationNumber} was rejected.`,
        type: 'ERROR',
        category: 'SUBSIDY',
        actionUrl: '/owner/subsidies',
        dedupeKey: `subsidy-status:${subsidy.id}:REJECTED`,
      });
    } else if (subsidy.status === 'RECEIVED' || subsidy.status === 'PARTIALLY_RECEIVED') {
      await notificationService.notifyRole(['OWNER', 'MANAGER'], {
        title: 'Subsidy payment received',
        message: `₹${subsidy.receivedAmount} received for subsidy ${subsidy.applicationNumber}.`,
        type: 'SUCCESS',
        category: 'SUBSIDY',
        actionUrl: '/owner/subsidies',
        dedupeKey: `subsidy-status:${subsidy.id}:${subsidy.status}`,
      });
    }
  });

  return subsidy;
}

export async function addSubsidyDocument({ id, payload, user, ipAddress }) {
  const docId = randomUUID();
  let storedFilename = null;
  let referenceUrl = payload.referenceUrl || `/api/v1/subsidies/${id}/documents/${docId}`;

  if (payload.contentBase64) {
    const cleanBase64 = payload.contentBase64.replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
      throw new AppError('Uploaded file must be between 1 byte and 5 MB', 400);
    }
    const ext = MIME_TO_EXT[payload.fileType] || 'bin';
    storedFilename = `${docId}.${ext}`;
    await fs.mkdir(SUBSIDY_UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(SUBSIDY_UPLOAD_DIR, storedFilename), buffer);
    referenceUrl = `/api/v1/subsidies/${id}/documents/${docId}`;
  }

  return prisma.$transaction(async (tx) => {
    const existing = await tx.subsidyApplication.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Subsidy application not found', 404);
    }

    const currentDocs = Array.isArray(existing.documents) ? existing.documents : [];
    const newDoc = {
      id: docId,
      name: payload.name,
      fileType: payload.fileType,
      sizeBytes: payload.sizeBytes,
      referenceUrl,
      storedFilename,
      uploadedById: user.id,
      uploadedByName: user.name,
      uploadedAt: new Date().toISOString(),
    };

    const updated = await tx.subsidyApplication.update({
      where: { id },
      data: {
        documents: [...currentDocs, newDoc],
      },
    });

    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'SUBSIDY_DOCUMENT_ADDED',
        entityType: 'SubsidyApplication',
        entityId: updated.id,
        newValue: { documentName: newDoc.name, fileType: newDoc.fileType },
        ipAddress: ipAddress || null,
      },
    });

    return enrichSubsidyRecord(updated);
  });

  await notificationService.safeNotify(async () => {
    if (subsidy.status === 'APPROVED') {
      await notificationService.notifyRole(['OWNER', 'MANAGER'], {
        title: 'Subsidy approved (awaiting disbursement)',
        message: `Subsidy ${subsidy.applicationNumber} approved for ₹${subsidy.approvedAmount ?? subsidy.appliedAmount}. Funds not yet received.`,
        type: 'INFO',
        category: 'SUBSIDY',
        actionUrl: '/owner/subsidies',
        dedupeKey: `subsidy-status:${subsidy.id}:APPROVED`,
      });
    } else if (subsidy.status === 'REJECTED') {
      await notificationService.notifyRole(['OWNER', 'MANAGER'], {
        title: 'Subsidy application rejected',
        message: `Subsidy application ${subsidy.applicationNumber} was rejected.`,
        type: 'ERROR',
        category: 'SUBSIDY',
        actionUrl: '/owner/subsidies',
        dedupeKey: `subsidy-status:${subsidy.id}:REJECTED`,
      });
    } else if (subsidy.status === 'RECEIVED' || subsidy.status === 'PARTIALLY_RECEIVED') {
      await notificationService.notifyRole(['OWNER', 'MANAGER'], {
        title: 'Subsidy payment received',
        message: `₹${subsidy.receivedAmount} received for subsidy ${subsidy.applicationNumber}.`,
        type: 'SUCCESS',
        category: 'SUBSIDY',
        actionUrl: '/owner/subsidies',
        dedupeKey: `subsidy-status:${subsidy.id}:${subsidy.status}`,
      });
    }
  });

  return subsidy;
}

export async function getSubsidyDocumentFile({ id, docId }) {
  const existing = await prisma.subsidyApplication.findUnique({
    where: { id },
    select: { id: true, documents: true },
  });
  if (!existing) {
    throw new AppError('Subsidy application not found', 404);
  }

  const docs = Array.isArray(existing.documents) ? existing.documents : [];
  const doc = docs.find((d) => d.id === docId);
  if (!doc || !doc.storedFilename) {
    throw new AppError('Uploaded document file not found', 404);
  }

  const safeName = path.basename(doc.storedFilename);
  const filePath = path.join(SUBSIDY_UPLOAD_DIR, safeName);
  try {
    await fs.access(filePath);
  } catch {
    throw new AppError('Document file is missing from storage', 404);
  }

  return {
    filePath,
    fileName: doc.name,
    fileType: doc.fileType,
  };
}

export async function getSubsidySummary() {
  const allApps = await prisma.subsidyApplication.findMany({
    select: {
      status: true,
      appliedAmount: true,
      approvedAmount: true,
      receivedAmount: true,
    },
  });

  let totalApplied = 0;
  let totalApproved = 0;
  let totalReceived = 0;
  let totalPending = 0;
  const statusCounts = {};

  for (const app of allApps) {
    statusCounts[app.status] = (statusCounts[app.status] || 0) + 1;
    if (app.status !== 'REJECTED') {
      totalApplied += Number(app.appliedAmount || 0);
      totalApproved += Number(app.approvedAmount || 0);
      totalReceived += Number(app.receivedAmount || 0);
      if (app.status !== 'RECEIVED') {
        const target = app.approvedAmount != null ? Number(app.approvedAmount) : Number(app.appliedAmount);
        totalPending += Math.max(0, target - Number(app.receivedAmount || 0));
      }
    }
  }

  return {
    totalApplications: allApps.length,
    totalApplied: toFixedMoney(totalApplied),
    totalApproved: toFixedMoney(totalApproved),
    totalReceived: toFixedMoney(totalReceived),
    totalPending: toFixedMoney(totalPending),
    statusCounts,
  };
}
