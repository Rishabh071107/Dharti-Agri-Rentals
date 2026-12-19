import { sendSuccess, sendPaginated } from '../../utils/apiResponse.js';
import * as jobService from './job.service.js';

export async function list(req, res, next) {
  try {
    const query = req.validatedQuery || req.query;
    const { items, pagination } = await jobService.listJobs(query, req.user);
    return sendPaginated(res, {
      message: 'Jobs retrieved successfully',
      data: items,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const job = await jobService.createJobFromBooking(req.body);
    return sendSuccess(res, {
      status: 201,
      message: 'Job created and assigned successfully',
      data: { job },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const job = await jobService.getJobById(req.params.id, req.user);
    return sendSuccess(res, {
      message: 'Job retrieved successfully',
      data: { job },
    });
  } catch (err) {
    return next(err);
  }
}

export async function reassign(req, res, next) {
  try {
    const job = await jobService.reassignJob(req.params.id, req.body);
    return sendSuccess(res, {
      message: 'Job assignment updated successfully',
      data: { job },
    });
  } catch (err) {
    return next(err);
  }
}
