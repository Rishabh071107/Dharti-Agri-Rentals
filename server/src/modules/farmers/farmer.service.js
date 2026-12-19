import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import * as notificationService from '../notifications/notification.service.js';
import { SAFE_USER_SELECT } from '../../middleware/auth.middleware.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';

const FARMER_INCLUDE = {
  user: {
    select: SAFE_USER_SELECT,
  },
};

function generateFarmerCode() {
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `FRM-${randomSuffix}`;
}

function assertFarmerAccess(farmer, actor) {
  if (actor.role === 'FARMER' && farmer.userId !== actor.id) {
    throw new AppError('You do not have permission to access another farmer profile', 403);
  }
}

export async function listFarmers(query = {}) {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 10, maxLimit: 100 });
  const where = {};

  if (query.village) {
    where.village = { contains: query.village, mode: 'insensitive' };
  }

  if (query.isActive === 'true' || query.isActive === 'false') {
    where.isActive = query.isActive === 'true';
  }

  if (query.search) {
    where.OR = [
      { farmerCode: { contains: query.search, mode: 'insensitive' } },
      { village: { contains: query.search, mode: 'insensitive' } },
      { user: { name: { contains: query.search, mode: 'insensitive' } } },
      { user: { phone: { contains: query.search, mode: 'insensitive' } } },
      { user: { email: { contains: query.search, mode: 'insensitive' } } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.farmerProfile.findMany({
      where,
      include: FARMER_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.farmerProfile.count({ where }),
  ]);

  return {
    items,
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function createFarmer(data) {
  const existingEmail = await prisma.user.findUnique({ where: { email: data.email } });
  if (existingEmail) {
    throw new AppError('A user with this email already exists', 409);
  }

  const rawPassword = data.password || crypto.randomBytes(12).toString('base64url');
  const passwordHash = await bcrypt.hash(rawPassword, 10);

  const created = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        passwordHash,
        role: 'FARMER',
        isActive: true,
      },
      select: SAFE_USER_SELECT,
    });

    const farmer = await tx.farmerProfile.create({
      data: {
        userId: user.id,
        farmerCode: generateFarmerCode(),
        address: data.address,
        village: data.village,
        district: data.district,
        state: data.state,
        preferredLanguage: data.preferredLanguage || 'en',
        isActive: true,
      },
      include: FARMER_INCLUDE,
    });

    return farmer;
  });

  await notificationService.safeNotify(async () => {
    await notificationService.createNotification({
      userId: created.userId,
      title: 'Welcome to Dharti Agri Rentals',
      message: `Your farmer profile (${created.farmerCode}) has been registered.`,
      type: 'SUCCESS',
      category: 'SYSTEM',
      actionUrl: '/farmer/dashboard',
      dedupeKey: `farmer-welcome:${created.id}`,
    });
    await notificationService.notifyRole('MANAGER', {
      title: 'New farmer registered',
      message: `${created.user?.name || 'A farmer'} (${created.village}) has been registered.`,
      type: 'INFO',
      category: 'SYSTEM',
      actionUrl: `/manager/farmers/${created.id}`,
      dedupeKey: `farmer-created:${created.id}`,
    });
  });

  return created;
}

export async function getFarmerById(id, actor) {
  const farmer = await prisma.farmerProfile.findUnique({
    where: { id },
    include: FARMER_INCLUDE,
  });

  if (!farmer) {
    throw new AppError('Farmer profile not found', 404);
  }

  assertFarmerAccess(farmer, actor);
  return farmer;
}

export async function getMyFarmerProfile(userId) {
  const farmer = await prisma.farmerProfile.findUnique({
    where: { userId },
    include: FARMER_INCLUDE,
  });

  if (!farmer) {
    throw new AppError('Farmer profile not found for this account', 404);
  }

  return farmer;
}

export async function updateFarmer(id, data, actor) {
  const existing = await prisma.farmerProfile.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Farmer profile not found', 404);
  }

  assertFarmerAccess(existing, actor);

  const userUpdates = {};
  if (data.name !== undefined) userUpdates.name = data.name;
  if (data.phone !== undefined) userUpdates.phone = data.phone;

  const profileUpdates = {};
  if (data.address !== undefined) profileUpdates.address = data.address;
  if (data.village !== undefined) profileUpdates.village = data.village;
  if (data.district !== undefined) profileUpdates.district = data.district;
  if (data.state !== undefined) profileUpdates.state = data.state;
  if (data.preferredLanguage !== undefined) {
    profileUpdates.preferredLanguage = data.preferredLanguage;
  }

  return prisma.$transaction(async (tx) => {
    if (Object.keys(userUpdates).length > 0) {
      await tx.user.update({
        where: { id: existing.userId },
        data: userUpdates,
      });
    }

    return tx.farmerProfile.update({
      where: { id },
      data: profileUpdates,
      include: FARMER_INCLUDE,
    });
  });
}

export async function updateFarmerStatus(id, isActive) {
  const existing = await prisma.farmerProfile.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Farmer profile not found', 404);
  }

  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: existing.userId },
      data: { isActive },
    });

    return tx.farmerProfile.update({
      where: { id },
      data: { isActive },
      include: FARMER_INCLUDE,
    });
  });
}

export async function getFarmerBookings(id, actor) {
  const farmer = await prisma.farmerProfile.findUnique({ where: { id } });
  if (!farmer) {
    throw new AppError('Farmer profile not found', 404);
  }

  assertFarmerAccess(farmer, actor);
  return prisma.booking.findMany({
    where: { farmerId: id },
    include: {
      field: true,
      machineryCategory: true,
      requestedMachine: true,
    },
    orderBy: { createdAt: 'desc' },
  });
}
