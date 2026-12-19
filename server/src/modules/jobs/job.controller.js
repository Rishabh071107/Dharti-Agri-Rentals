import path from 'node:path';
import { sendSuccess, sendPaginated } from '../../utils/apiResponse.js';
import { EVIDENCE_UPLOAD_DIR } from '../../middleware/upload.middleware.js';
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

export async function start(req, res, next) {
  try {
    const job = await jobService.startJob(req.params.id, req.body, req.user);
    return sendSuccess(res, {
      message: 'Job started successfully',
      data: { job },
    });
  } catch (err) {
    return next(err);
  }
}

export async function complete(req, res, next) {
  try {
    const job = await jobService.completeJob(req.params.id, req.body, req.user);
    return sendSuccess(res, {
      message: 'Job submitted for verification',
      data: { job },
    });
  } catch (err) {
    return next(err);
  }
}

export async function uploadEvidence(req, res, next) {
  try {
    const evidence = await jobService.addJobEvidence(
      req.params.id,
      {
        file: req.file,
        evidenceType: req.body?.evidenceType,
        notes: req.body?.notes,
      },
      req.user
    );
    return sendSuccess(res, {
      status: 201,
      message: 'Job evidence uploaded successfully',
      data: { evidence },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getEvidenceFile(req, res, next) {
  try {
    const evidence = await jobService.getJobEvidenceFile(
      req.params.id,
      req.params.evidenceId,
      req.user
    );
    const fullPath = path.join(EVIDENCE_UPLOAD_DIR, evidence.fileName);
    return res.sendFile(fullPath);
  } catch (err) {
    return next(err);
  }
}

export async function verify(req, res, next) {
  try {
    const job = await jobService.verifyJob(req.params.id, req.body, req.user);
    return sendSuccess(res, {
      message: `Job marked as ${job.status}`,
      data: { job },
    });
  } catch (err) {
    return next(err);
  }
}
