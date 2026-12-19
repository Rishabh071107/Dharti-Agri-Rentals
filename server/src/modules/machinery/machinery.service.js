import crypto from 'node:crypto';
import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';

function generateMachineCode() {
  return `MCH-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

export function isMachineryAllocatable(machinery) {
  return Boolean(machinery && machinery.status === 'AVAILABLE');
}

export async function listCategories() {
  return prisma.machineryCategory.findMany({
    include: {
      machinery: {
        select: {
          id: true,
          status: true,
          hourlyRate: true,
          acreageRate: true,
          dailyRate: true,
        },
      },
    },
    orderBy: { name: 'asc' },
  });
}

export async function createCategory(data) {
  const existing = await prisma.machineryCategory.findUnique({
    where: { name: data.name },
  });
  if (existing) {
    throw new AppError('A machinery category with this name already exists', 409);
  }

  return prisma.machineryCategory.create({
    data: {
      name: data.name,
      description: data.description || null,
      isActive: true,
    },
  });
}

export async function updateCategory(id, data) {
  const existing = await prisma.machineryCategory.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Machinery category not found', 404);
  }

  return prisma.machineryCategory.update({
    where: { id },
    data,
  });
}

export async function listMachinery(query = {}) {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 10, maxLimit: 100 });
  const where = {};

  if (query.categoryId) {
    where.categoryId = query.categoryId;
  }

  if (query.status) {
    where.status = query.status;
  }

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { machineCode: { contains: query.search, mode: 'insensitive' } },
      { registrationNumber: { contains: query.search, mode: 'insensitive' } },
      { brand: { contains: query.search, mode: 'insensitive' } },
      { model: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.machinery.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.machinery.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function listAvailableMachinery(categoryId) {
  const where = { status: 'AVAILABLE' };
  if (categoryId) where.categoryId = categoryId;

  return prisma.machinery.findMany({
    where,
    include: { category: true },
    orderBy: { name: 'asc' },
  });
}

export async function createMachinery(data) {
  const category = await prisma.machineryCategory.findUnique({
    where: { id: data.categoryId },
  });
  if (!category || !category.isActive) {
    throw new AppError('Valid active machinery category is required', 400);
  }

  const machineCode = data.machineCode || generateMachineCode();

  return prisma.machinery.create({
    data: {
      categoryId: data.categoryId,
      machineCode,
      name: data.name,
      brand: data.brand || null,
      model: data.model || null,
      registrationNumber: data.registrationNumber || null,
      capacity: data.capacity || null,
      specifications: data.specifications ?? undefined,
      hourlyRate: data.hourlyRate ?? null,
      acreageRate: data.acreageRate ?? null,
      dailyRate: data.dailyRate ?? null,
      status: data.status || 'AVAILABLE',
      purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : null,
      notes: data.notes || null,
    },
    include: { category: true },
  });
}

export async function getMachineryById(id) {
  const machinery = await prisma.machinery.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!machinery) {
    throw new AppError('Machinery not found', 404);
  }

  return machinery;
}

export async function updateMachinery(id, data) {
  const existing = await prisma.machinery.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Machinery not found', 404);
  }

  if (data.categoryId) {
    const category = await prisma.machineryCategory.findUnique({
      where: { id: data.categoryId },
    });
    if (!category || !category.isActive) {
      throw new AppError('Valid active machinery category is required', 400);
    }
  }

  return prisma.machinery.update({
    where: { id },
    data: {
      ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.brand !== undefined ? { brand: data.brand } : {}),
      ...(data.model !== undefined ? { model: data.model } : {}),
      ...(data.registrationNumber !== undefined
        ? { registrationNumber: data.registrationNumber }
        : {}),
      ...(data.capacity !== undefined ? { capacity: data.capacity } : {}),
      ...(data.specifications !== undefined ? { specifications: data.specifications } : {}),
      ...(data.hourlyRate !== undefined ? { hourlyRate: data.hourlyRate } : {}),
      ...(data.acreageRate !== undefined ? { acreageRate: data.acreageRate } : {}),
      ...(data.dailyRate !== undefined ? { dailyRate: data.dailyRate } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.purchaseDate !== undefined
        ? { purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : null }
        : {}),
      ...(data.notes !== undefined ? { notes: data.notes } : {}),
    },
    include: { category: true },
  });
}

export async function updateMachineryStatus(id, status) {
  const existing = await prisma.machinery.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Machinery not found', 404);
  }

  return prisma.machinery.update({
    where: { id },
    data: { status },
    include: { category: true },
  });
}

export async function deleteMachinery(id) {
  const existing = await prisma.machinery.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          requestedBookings: true,
          allocations: true,
          jobs: true,
        },
      },
    },
  });

  if (!existing) {
    throw new AppError('Machinery not found', 404);
  }

  const [invoiceCount, maintenanceCount, fuelCount, subsidyCount] = await Promise.all([
    prisma.invoice.count({ where: { machineryId: id } }),
    prisma.maintenanceRecord.count({ where: { machineryId: id } }),
    prisma.fuelRecord.count({ where: { machineryId: id } }),
    prisma.subsidyApplication.count({ where: { machineryId: id } }),
  ]);

  const counts = existing._count || {};
  const hasLinkedRecords =
    Object.values(counts).some((c) => c > 0) ||
    invoiceCount > 0 ||
    maintenanceCount > 0 ||
    fuelCount > 0 ||
    subsidyCount > 0;

  if (hasLinkedRecords) {
    throw new AppError(
      'Cannot permanently delete machinery with linked bookings, schedules, jobs, invoices, maintenance, fuel, or subsidy records. Mark it INACTIVE instead.',
      409
    );
  }

  return prisma.$transaction(async (tx) => {
    const deleted = await tx.machinery.delete({ where: { id } });

    const remainingInCategory = await tx.machinery.count({
      where: {
        categoryId: existing.categoryId,
        status: { not: 'INACTIVE' },
      },
    });

    if (remainingInCategory === 0) {
      await tx.booking.updateMany({
        where: {
          machineryCategoryId: existing.categoryId,
          status: { in: ['PENDING', 'APPROVED'] },
        },
        data: {
          status: 'CANCELLED',
          rejectionReason: 'Automatically cancelled: no machinery remaining in this category',
          reviewedAt: new Date(),
        },
      });
    }

    return deleted;
  });
}
