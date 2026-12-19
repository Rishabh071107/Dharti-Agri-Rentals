import { sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import * as subsidyService from './subsidy.service.js';

export async function createSubsidy(req, res, next) {
  try {
    const app = await subsidyService.createSubsidy({
      payload: req.body,
      user: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, {
      status: 201,
      message: 'Subsidy application created successfully',
      data: app,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listSubsidies(req, res, next) {
  try {
    const { applications, pagination } = await subsidyService.listSubsidies({
      query: req.validatedQuery || req.query,
    });
    return sendPaginated(res, {
      status: 200,
      message: 'Subsidy applications retrieved successfully',
      data: applications,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getSubsidyById(req, res, next) {
  try {
    const app = await subsidyService.getSubsidyById({ id: req.params.id });
    return sendSuccess(res, {
      status: 200,
      message: 'Subsidy application retrieved successfully',
      data: app,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateSubsidy(req, res, next) {
  try {
    const app = await subsidyService.updateSubsidy({
      id: req.params.id,
      payload: req.body,
      user: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Subsidy application updated successfully',
      data: app,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateSubsidyStatus(req, res, next) {
  try {
    const app = await subsidyService.updateSubsidyStatus({
      id: req.params.id,
      payload: req.body,
      user: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Subsidy application status updated successfully',
      data: app,
    });
  } catch (err) {
    return next(err);
  }
}

export async function addSubsidyDocument(req, res, next) {
  try {
    const app = await subsidyService.addSubsidyDocument({
      id: req.params.id,
      payload: req.body,
      user: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, {
      status: 201,
      message: 'Supporting document attached successfully',
      data: app,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getSubsidyDocumentFile(req, res, next) {
  try {
    const fileInfo = await subsidyService.getSubsidyDocumentFile({
      id: req.params.id,
      docId: req.params.docId,
    });
    res.setHeader('Content-Type', fileInfo.fileType);
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${fileInfo.fileName.replace(/["\r\n]/g, '')}"`
    );
    return res.sendFile(fileInfo.filePath);
  } catch (err) {
    return next(err);
  }
}

export async function getSubsidySummary(_req, res, next) {
  try {
    const summary = await subsidyService.getSubsidySummary();
    return sendSuccess(res, {
      status: 200,
      message: 'Subsidy summary retrieved successfully',
      data: summary,
    });
  } catch (err) {
    return next(err);
  }
}
