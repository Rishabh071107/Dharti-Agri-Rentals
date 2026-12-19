import { sendSuccess } from '../../utils/apiResponse.js';
import * as analyticsService from './analytics.service.js';

export async function getOwnerDashboard(req, res, next) {
  try {
    const data = await analyticsService.getOwnerDashboardAnalytics(req.validatedQuery || req.query);
    return sendSuccess(res, {
      status: 200,
      message: 'Owner dashboard analytics retrieved successfully',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getManagerDashboard(req, res, next) {
  try {
    const data = await analyticsService.getManagerDashboardAnalytics(req.validatedQuery || req.query);
    return sendSuccess(res, {
      status: 200,
      message: 'Manager dashboard analytics retrieved successfully',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getRevenueAnalytics(req, res, next) {
  try {
    const full = await analyticsService.getOwnerDashboardAnalytics(req.validatedQuery || req.query);
    return sendSuccess(res, {
      status: 200,
      message: 'Revenue analytics retrieved successfully',
      data: {
        totalRevenue: full.kpis.totalRevenue,
        amountCollected: full.kpis.amountCollected,
        outstandingPayments: full.kpis.outstandingPayments,
        revenueTrends: full.revenueTrends,
        paymentMethodBreakdown: full.paymentMethodBreakdown,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getExpenseAnalytics(req, res, next) {
  try {
    const full = await analyticsService.getOwnerDashboardAnalytics(req.validatedQuery || req.query);
    return sendSuccess(res, {
      status: 200,
      message: 'Expense analytics retrieved successfully',
      data: {
        fuelExpenditure: full.kpis.fuelExpenditure,
        maintenanceExpenditure: full.kpis.maintenanceExpenditure,
        payrollExpenditure: full.kpis.payrollExpenditure,
        totalOperatingExpenses: full.kpis.totalOperatingExpenses,
        expenseBreakdown: full.expenseBreakdown,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getOutstandingDues(req, res, next) {
  try {
    const full = await analyticsService.getOwnerDashboardAnalytics(req.validatedQuery || req.query);
    return sendSuccess(res, {
      status: 200,
      message: 'Outstanding dues retrieved successfully',
      data: {
        outstandingPayments: full.kpis.outstandingPayments,
        outstandingDues: full.outstandingDues,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMachineryUtilization(req, res, next) {
  try {
    const full = await analyticsService.getOwnerDashboardAnalytics(req.validatedQuery || req.query);
    return sendSuccess(res, {
      status: 200,
      message: 'Machinery utilization analytics retrieved successfully',
      data: {
        machineryCount: full.kpis.machineryCount,
        machinesUnderMaintenance: full.kpis.machinesUnderMaintenance,
        machineryUtilizationPct: full.kpis.machineryUtilizationPct,
        machineryPerformance: full.machineryPerformance,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPayrollAnalytics(req, res, next) {
  try {
    const full = await analyticsService.getOwnerDashboardAnalytics(req.validatedQuery || req.query);
    return sendSuccess(res, {
      status: 200,
      message: 'Payroll analytics retrieved successfully',
      data: {
        payrollExpenditure: full.kpis.payrollExpenditure,
      },
    });
  } catch (err) {
    return next(err);
  }
}
