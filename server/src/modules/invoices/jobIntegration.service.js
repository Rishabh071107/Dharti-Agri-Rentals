import prisma from '../../config/prisma.js';
import AppError from '../../utils/AppError.js';

/**
 * Contract-compatible integration adapter for Developer A's Job, FarmerProfile, and Machinery models.
 * When Developer A's models are merged into schema.prisma, this adapter reads directly from PostgreSQL.
 * Until then, it validates and normalizes a contract-compatible verified job payload.
 */
export function hasDeveloperAModels() {
  return (
    typeof prisma.job?.findUnique === 'function' &&
    typeof prisma.farmerProfile?.findUnique === 'function'
  );
}

export async function resolveFarmerProfileIdForUser(userId) {
  if (typeof prisma.farmerProfile?.findUnique !== 'function') {
    return null;
  }

  const profile = await prisma.farmerProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  return profile?.id ?? null;
}

function normalizeJobFromDatabase(job) {
  const completedArea = job.completedArea != null ? Number(job.completedArea) : null;
  const actualHours =
    job.actualStart && job.actualEnd
      ? Math.max(0, (new Date(job.actualEnd) - new Date(job.actualStart)) / (1000 * 60 * 60))
      : null;

  const acreageRate = job.machinery?.acreageRate != null ? Number(job.machinery.acreageRate) : null;
  const hourlyRate = job.machinery?.hourlyRate != null ? Number(job.machinery.hourlyRate) : null;

  let quantity = completedArea;
  let unit = job.areaUnit || 'ACRE';
  let unitRate = acreageRate;

  if ((quantity == null || unitRate == null) && actualHours != null && hourlyRate != null) {
    quantity = Number(actualHours.toFixed(2));
    unit = 'HOUR';
    unitRate = hourlyRate;
  }

  if (quantity == null || quantity <= 0 || unitRate == null || unitRate < 0) {
    throw new AppError(
      'Verified job is missing completed area/hours or applicable machinery rental rate',
      400
    );
  }

  return {
    id: job.id,
    jobNumber: job.jobNumber,
    bookingId: job.bookingId ?? null,
    farmerId: job.farmerId,
    farmerUserId: job.farmer?.userId ?? null,
    farmerName: job.farmer?.user?.name || 'Farmer',
    farmerPhone: job.farmer?.user?.phone ?? null,
    farmerVillage: job.farmer?.village ?? null,
    machineryId: job.machineryId ?? null,
    machineryName: job.machinery?.name || 'Agricultural Machinery',
    status: job.status,
    completedArea: completedArea ?? quantity,
    areaUnit: job.areaUnit || unit,
    quantity,
    unit,
    unitRate,
  };
}

export async function resolveVerifiedJobForInvoicing(jobId, fallbackContext) {
  if (typeof prisma.job?.findUnique === 'function') {
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        farmer: {
          include: {
            user: {
              select: { id: true, name: true, phone: true },
            },
          },
        },
        machinery: true,
        booking: true,
      },
    });

    if (job) {
      if (job.status !== 'VERIFIED') {
        throw new AppError(
          `Invoices can only be generated for VERIFIED jobs. Current job status: ${job.status}`,
          409
        );
      }

      return normalizeJobFromDatabase(job);
    }

    if (!fallbackContext) {
      throw new AppError('Job not found', 404);
    }
  }

  if (!fallbackContext) {
    throw new AppError(
      'Job model is not yet available in this branch. Provide a verified jobContext payload matching the Developer A Job contract.',
      424
    );
  }

  if (fallbackContext.status !== 'VERIFIED') {
    throw new AppError(
      `Invoices can only be generated for VERIFIED jobs. Current job status: ${fallbackContext.status}`,
      409
    );
  }

  const quantity = fallbackContext.completedArea ?? fallbackContext.actualHours;
  if (!quantity || quantity <= 0) {
    throw new AppError('Verified job must have positive completedArea or actualHours', 400);
  }

  const unit = fallbackContext.rateUnit || (fallbackContext.completedArea ? fallbackContext.areaUnit : 'HOUR');

  return {
    id: jobId,
    jobNumber: fallbackContext.jobNumber || `JOB-${jobId.slice(0, 8).toUpperCase()}`,
    bookingId: fallbackContext.bookingId ?? null,
    farmerId: fallbackContext.farmerId,
    farmerUserId: fallbackContext.farmerUserId ?? null,
    farmerName: fallbackContext.farmerName,
    farmerPhone: fallbackContext.farmerPhone ?? null,
    farmerVillage: fallbackContext.farmerVillage ?? null,
    machineryId: fallbackContext.machineryId ?? null,
    machineryName: fallbackContext.machineryName,
    status: fallbackContext.status,
    completedArea: fallbackContext.completedArea ?? quantity,
    areaUnit: fallbackContext.areaUnit || unit,
    quantity,
    unit,
    unitRate: fallbackContext.unitRate,
  };
}
