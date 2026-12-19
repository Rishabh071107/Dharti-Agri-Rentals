import { sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import * as fuelService from './fuel.service.js';

export async function createFuelRecord(req, res, next) {
  try {
    const record = await fuelService.createFuelRecord({
      payload: req.body,
      user: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, {
      status: 201,
      message: 'Fuel record created successfully',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listFuelRecords(req, res, next) {
  try {
    const { records, pagination } = await fuelService.listFuelRecords({
      user: req.user,
      query: req.validatedQuery || req.query,
    });
    return sendPaginated(res, {
      status: 200,
      message: 'Fuel records retrieved successfully',
      data: records,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getFuelRecordById(req, res, next) {
  try {
    const record = await fuelService.getFuelRecordById({
      id: req.params.id,
      user: req.user,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Fuel record retrieved successfully',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMachineryFuelHistory(req, res, next) {
  try {
    const data = await fuelService.getMachineryFuelHistory({
      machineryId: req.params.machineryId,
      user: req.user,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Machinery fuel history retrieved successfully',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getFuelSummary(req, res, next) {
  try {
    const data = await fuelService.getFuelSummary({
      user: req.user,
      query: req.validatedQuery || req.query,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Fuel summary retrieved successfully',
      data,
    });
  } catch (err) {
    return next(err);
  }
}
