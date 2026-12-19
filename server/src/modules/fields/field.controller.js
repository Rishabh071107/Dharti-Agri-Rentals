import { sendSuccess, sendPaginated } from '../../utils/apiResponse.js';
import * as fieldService from './field.service.js';

export async function list(req, res, next) {
  try {
    const query = req.validatedQuery || req.query;
    const { items, pagination } = await fieldService.listFields(query, req.user);
    return sendPaginated(res, {
      message: 'Fields retrieved successfully',
      data: items,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const field = await fieldService.createField(req.body, req.user);
    return sendSuccess(res, {
      status: 201,
      message: 'Field registered successfully',
      data: { field },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const field = await fieldService.getFieldById(req.params.id, req.user);
    return sendSuccess(res, {
      message: 'Field retrieved successfully',
      data: { field },
    });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const field = await fieldService.updateField(req.params.id, req.body, req.user);
    return sendSuccess(res, {
      message: 'Field updated successfully',
      data: { field },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const field = await fieldService.updateFieldStatus(
      req.params.id,
      req.body.isActive,
      req.user
    );
    return sendSuccess(res, {
      message: 'Field status updated successfully',
      data: { field },
    });
  } catch (err) {
    return next(err);
  }
}
