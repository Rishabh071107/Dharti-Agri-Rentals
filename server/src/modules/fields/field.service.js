import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';
import { SAFE_USER_SELECT } from '../../middleware/auth.middleware.js';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination.js';
import { convertToAcres } from '../../utils/areaUnits.js';
import * as notificationService from '../notifications/notification.service.js';

const FIELD_INCLUDE = {
  farmer: {
    include: {
      user: {
        select: SAFE_USER_SELECT,
      },
    },
  },
};

function withAreaMetadata(field) {
  return {
    ...field,
    areaInAcres: convertToAcres(field.area, field.areaUnit),
  };
}

async function resolveActorFarmerProfile(userId) {
  const profile = await prisma.farmerProfile.findUnique({ where: { userId } });
  if (!profile) {
    throw new AppError('Farmer profile not found for this account', 404);
  }
  return profile;
}

function assertFieldAccess(field, actor) {
  if (actor.role === 'FARMER' && field.farmer?.userId !== actor.id) {
    throw new AppError('You do not have permission to access another farmer field', 403);
  }
}

export async function listFields(query = {}, actor) {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 10, maxLimit: 100 });
  const where = {};

  if (actor.role === 'FARMER') {
    const actorProfile = await resolveActorFarmerProfile(actor.id);
    where.farmerId = actorProfile.id;
  } else if (query.farmerId) {
    where.farmerId = query.farmerId;
  }

  if (query.village) {
    where.village = { contains: query.village, mode: 'insensitive' };
  }

  if (query.areaUnit) {
    where.areaUnit = query.areaUnit;
  }

  if (query.isActive === 'true' || query.isActive === 'false') {
    where.isActive = query.isActive === 'true';
  }

  if (query.search) {
    where.OR = [
      { fieldName: { contains: query.search, mode: 'insensitive' } },
      { village: { contains: query.search, mode: 'insensitive' } },
      { locationDescription: { contains: query.search, mode: 'insensitive' } },
      { farmer: { farmerCode: { contains: query.search, mode: 'insensitive' } } },
      { farmer: { user: { name: { contains: query.search, mode: 'insensitive' } } } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.farmerField.findMany({
      where,
      include: FIELD_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.farmerField.count({ where }),
  ]);

  return {
    items: items.map(withAreaMetadata),
    pagination: buildPaginationMeta({ page, limit, total }),
  };
}

export async function createField(data, actor) {
  let targetFarmerId = data.farmerId;

  if (actor.role === 'FARMER') {
    const actorProfile = await resolveActorFarmerProfile(actor.id);
    if (targetFarmerId && targetFarmerId !== actorProfile.id) {
      throw new AppError('Farmers can only register fields under their own profile', 403);
    }
    targetFarmerId = actorProfile.id;
  } else if (!targetFarmerId) {
    throw new AppError('farmerId is required when registering a field as staff', 400);
  }

  const farmer = await prisma.farmerProfile.findUnique({ where: { id: targetFarmerId } });
  if (!farmer) {
    throw new AppError('Target farmer profile not found', 404);
  }

  const field = await prisma.farmerField.create({
    data: {
      farmerId: targetFarmerId,
      fieldName: data.fieldName,
      area: data.area,
      areaUnit: data.areaUnit,
      village: data.village,
      locationDescription: data.locationDescription,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      isActive: true,
    },
    include: FIELD_INCLUDE,
  });

  await notificationService.safeNotify(async () => {
    if (farmer.userId) {
      await notificationService.createNotification({
        userId: farmer.userId,
        title: 'Field registered',
        message: `Field "${field.fieldName}" (${field.area} ${field.areaUnit}) has been added.`,
        type: 'SUCCESS',
        category: 'SYSTEM',
        actionUrl: '/farmer/fields',
        dedupeKey: `field-created:${field.id}`,
      });
    }
    await notificationService.notifyRole('MANAGER', {
      title: 'New field registered',
      message: `${field.fieldName} (${field.area} ${field.areaUnit}, ${field.village}) registered.`,
      type: 'INFO',
      category: 'SYSTEM',
      actionUrl: '/manager/fields',
      dedupeKey: `field-created-mgr:${field.id}`,
    });
  });

  return withAreaMetadata(field);
}

export async function getFieldById(id, actor) {
  const field = await prisma.farmerField.findUnique({
    where: { id },
    include: FIELD_INCLUDE,
  });

  if (!field) {
    throw new AppError('Field not found', 404);
  }

  assertFieldAccess(field, actor);
  return withAreaMetadata(field);
}

export async function updateField(id, data, actor) {
  const existing = await prisma.farmerField.findUnique({
    where: { id },
    include: FIELD_INCLUDE,
  });

  if (!existing) {
    throw new AppError('Field not found', 404);
  }

  assertFieldAccess(existing, actor);

  const updated = await prisma.farmerField.update({
    where: { id },
    data: {
      ...(data.fieldName !== undefined ? { fieldName: data.fieldName } : {}),
      ...(data.area !== undefined ? { area: data.area } : {}),
      ...(data.areaUnit !== undefined ? { areaUnit: data.areaUnit } : {}),
      ...(data.village !== undefined ? { village: data.village } : {}),
      ...(data.locationDescription !== undefined
        ? { locationDescription: data.locationDescription }
        : {}),
      ...(data.latitude !== undefined ? { latitude: data.latitude } : {}),
      ...(data.longitude !== undefined ? { longitude: data.longitude } : {}),
    },
    include: FIELD_INCLUDE,
  });

  return withAreaMetadata(updated);
}

export async function updateFieldStatus(id, isActive, actor) {
  const existing = await prisma.farmerField.findUnique({
    where: { id },
    include: FIELD_INCLUDE,
  });

  if (!existing) {
    throw new AppError('Field not found', 404);
  }

  assertFieldAccess(existing, actor);

  const updated = await prisma.farmerField.update({
    where: { id },
    data: { isActive },
    include: FIELD_INCLUDE,
  });

  return withAreaMetadata(updated);
}

export async function getFieldsByFarmerId(farmerId, actor) {
  const farmer = await prisma.farmerProfile.findUnique({ where: { id: farmerId } });
  if (!farmer) {
    throw new AppError('Farmer profile not found', 404);
  }

  if (actor.role === 'FARMER' && farmer.userId !== actor.id) {
    throw new AppError('You do not have permission to access another farmer fields', 403);
  }

  const fields = await prisma.farmerField.findMany({
    where: { farmerId },
    include: FIELD_INCLUDE,
    orderBy: { createdAt: 'desc' },
  });

  return fields.map(withAreaMetadata);
}
