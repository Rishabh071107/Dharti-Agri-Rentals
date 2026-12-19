import { Router } from 'express';
import prisma from '../../config/prisma.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/role.middleware.js';
import { ROLES } from '../../config/roles.js';
import { sendSuccess } from '../../utils/apiResponse.js';

const router = Router();

router.use(authenticate);

router.get(
  '/overview',
  authorize(ROLES.OWNER, ROLES.MANAGER, ROLES.FARMER),
  async (req, res, next) => {
    try {
      if (req.user.role === ROLES.FARMER) {
        const farmer = await prisma.farmerProfile.findUnique({
          where: { userId: req.user.id },
        });
        if (!farmer) {
          return sendSuccess(res, {
            message: 'Farmer overview retrieved',
            data: {
              role: req.user.role,
              counts: { fields: 0, bookings: 0, pendingBookings: 0, rejectedBookings: 0, activeJobs: 0, verifiedJobs: 0 },
              recentBookings: [],
            },
          });
        }

        const [fields, bookings, pendingBookings, rejectedBookings, activeJobs, verifiedJobs, recentBookings] =
          await Promise.all([
            prisma.farmerField.count({ where: { farmerId: farmer.id, isActive: true } }),
            prisma.booking.count({ where: { farmerId: farmer.id } }),
            prisma.booking.count({ where: { farmerId: farmer.id, status: 'PENDING' } }),
            prisma.booking.count({ where: { farmerId: farmer.id, status: 'REJECTED' } }),
            prisma.job.count({
              where: {
                farmerId: farmer.id,
                status: { in: ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'SUBMITTED'] },
              },
            }),
            prisma.job.count({ where: { farmerId: farmer.id, status: 'VERIFIED' } }),
            prisma.booking.findMany({
              where: { farmerId: farmer.id },
              include: { machineryCategory: true, field: true },
              orderBy: { createdAt: 'desc' },
              take: 5,
            }),
          ]);

        return sendSuccess(res, {
          message: 'Farmer overview retrieved',
          data: {
            role: req.user.role,
            counts: { fields, bookings, pendingBookings, rejectedBookings, activeJobs, verifiedJobs },
            recentBookings,
          },
        });
      }

      const [
        totalFarmers,
        totalFields,
        availableMachinery,
        maintenanceMachinery,
        pendingBookings,
        approvedBookings,
        activeJobs,
        submittedJobs,
        verifiedJobs,
        recentBookings,
      ] = await Promise.all([
        prisma.farmerProfile.count({ where: { isActive: true } }),
        prisma.farmerField.count({ where: { isActive: true } }),
        prisma.machinery.count({ where: { status: 'AVAILABLE' } }),
        prisma.machinery.count({ where: { status: 'MAINTENANCE' } }),
        prisma.booking.count({ where: { status: 'PENDING' } }),
        prisma.booking.count({ where: { status: 'APPROVED' } }),
        prisma.job.count({ where: { status: { in: ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'] } } }),
        prisma.job.count({ where: { status: 'SUBMITTED' } }),
        prisma.job.count({ where: { status: 'VERIFIED' } }),
        prisma.booking.findMany({
          include: {
            farmer: { include: { user: { select: { name: true } } } },
            machineryCategory: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 5,
        }),
      ]);

      return sendSuccess(res, {
        message: 'Operations overview retrieved',
        data: {
          role: req.user.role,
          counts: {
            totalFarmers,
            totalFields,
            availableMachinery,
            maintenanceMachinery,
            pendingBookings,
            approvedBookings,
            activeJobs,
            submittedJobs,
            verifiedJobs,
          },
          recentBookings,
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
