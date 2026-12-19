import { sendSuccess, sendPaginated } from '../../utils/apiResponse.js';
import * as machineryService from './machinery.service.js';

export async function listCategories(_req, res, next) {
  try {
    const categories = await machineryService.listCategories();
    return sendSuccess(res, {
      message: 'Machinery categories retrieved successfully',
      data: { categories },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const category = await machineryService.createCategory(req.body);
    return sendSuccess(res, {
      status: 201,
      message: 'Machinery category created successfully',
      data: { category },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const category = await machineryService.updateCategory(req.params.id, req.body);
    return sendSuccess(res, {
      message: 'Machinery category updated successfully',
      data: { category },
    });
  } catch (err) {
    return next(err);
  }
}

export async function list(req, res, next) {
  try {
    const query = req.validatedQuery || req.query;
    const { items, pagination } = await machineryService.listMachinery(query);
    return sendPaginated(res, {
      message: 'Machinery retrieved successfully',
      data: items,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAvailable(req, res, next) {
  try {
    const machinery = await machineryService.listAvailableMachinery(req.query.categoryId);
    return sendSuccess(res, {
      message: 'Available machinery retrieved successfully',
      data: { machinery },
    });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const machinery = await machineryService.createMachinery(req.body);
    return sendSuccess(res, {
      status: 201,
      message: 'Machinery registered successfully',
      data: { machinery },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const machinery = await machineryService.getMachineryById(req.params.id);
    return sendSuccess(res, {
      message: 'Machinery retrieved successfully',
      data: { machinery },
    });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const machinery = await machineryService.updateMachinery(req.params.id, req.body);
    return sendSuccess(res, {
      message: 'Machinery updated successfully',
      data: { machinery },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const machinery = await machineryService.updateMachineryStatus(req.params.id, req.body.status);
    return sendSuccess(res, {
      message: 'Machinery status updated successfully',
      data: { machinery },
    });
  } catch (err) {
    return next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await machineryService.deleteMachinery(req.params.id);
    return sendSuccess(res, {
      message: 'Machinery deleted permanently',
    });
  } catch (err) {
    return next(err);
  }
}
