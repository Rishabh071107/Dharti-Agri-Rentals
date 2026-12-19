import { sendSuccess } from '../../utils/apiResponse.js';
import * as schedulingService from './scheduling.service.js';

export async function list(_req, res, next) {
  try {
    const query = _req.validatedQuery || _req.query;
    const allocations = await schedulingService.listSchedule(query);
    return sendSuccess(res, {
      message: 'Schedule retrieved successfully',
      data: { allocations },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listOperators(_req, res, next) {
  try {
    const operators = await schedulingService.listOperators();
    return sendSuccess(res, {
      message: 'Available operators retrieved successfully',
      data: { operators },
    });
  } catch (err) {
    return next(err);
  }
}

export async function recommend(req, res, next) {
  try {
    const query = req.validatedQuery || req.query;
    const recommendation = await schedulingService.getRecommendations(query);
    return sendSuccess(res, {
      message: 'Scheduling recommendations generated',
      data: recommendation,
    });
  } catch (err) {
    return next(err);
  }
}

export async function allocate(req, res, next) {
  try {
    const allocation = await schedulingService.confirmAllocation(req.body, req.user);
    return sendSuccess(res, {
      status: 201,
      message: 'Schedule allocation approved and confirmed',
      data: { allocation },
    });
  } catch (err) {
    return next(err);
  }
}
