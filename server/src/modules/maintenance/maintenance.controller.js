import { sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import { checkMachineryMaintenanceAvailability } from './machineryIntegration.service.js';
import * as maintenanceService from './maintenance.service.js';

export async function createMaintenance(req, res, next) {
  try {
    const record = await maintenanceService.createMaintenance({
      payload: req.body,
      user: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, {
      status: 201,
      message: 'Maintenance record created successfully',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listMaintenance(req, res, next) {
  try {
    const { records, pagination } = await maintenanceService.listMaintenance({
      user: req.user,
      query: req.validatedQuery || req.query,
    });
    return sendPaginated(res, {
      status: 200,
      message: 'Maintenance records retrieved successfully',
      data: records,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMaintenanceById(req, res, next) {
  try {
    const record = await maintenanceService.getMaintenanceById({
      id: req.params.id,
      user: req.user,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Maintenance record retrieved successfully',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMaintenanceSummary(req, res, next) {
  try {
    const summary = await maintenanceService.getMaintenanceSummary({ user: req.user });
    return sendSuccess(res, {
      status: 200,
      message: 'Maintenance summary retrieved successfully',
      data: summary,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getUpcomingMaintenance(req, res, next) {
  try {
    const data = await maintenanceService.getUpcomingMaintenance({ user: req.user });
    return sendSuccess(res, {
      status: 200,
      message: 'Upcoming maintenance retrieved successfully',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMachineryMaintenanceHistory(req, res, next) {
  try {
    const data = await maintenanceService.getMachineryMaintenanceHistory({
      machineryId: req.params.machineryId,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Machinery maintenance history retrieved successfully',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMachineryMaintenanceAvailability(req, res, next) {
  try {
    const q = req.validatedQuery || req.query;
    const data = await checkMachineryMaintenanceAvailability(req.params.machineryId, {
      startDate: q.startDate,
      endDate: q.endDate,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Machinery maintenance availability checked successfully',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateMaintenance(req, res, next) {
  try {
    const updated = await maintenanceService.updateMaintenance({
      id: req.params.id,
      payload: req.body,
      user: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Maintenance record updated successfully',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function completeMaintenance(req, res, next) {
  try {
    const updated = await maintenanceService.completeMaintenance({
      id: req.params.id,
      payload: req.body,
      user: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Maintenance marked as completed',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listMechanics(_req, res, next) {
  try {
    const mechanics = await maintenanceService.listMechanics();
    return sendSuccess(res, {
      status: 200,
      message: 'Mechanics retrieved successfully',
      data: mechanics,
    });
  } catch (err) {
    return next(err);
  }
}
