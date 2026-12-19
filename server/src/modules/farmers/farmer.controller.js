import { sendSuccess, sendPaginated } from '../../utils/apiResponse.js';
import * as farmerService from './farmer.service.js';
import * as fieldService from '../fields/field.service.js';

export async function list(req, res, next) {
  try {
    const query = req.validatedQuery || req.query;
    const { items, pagination } = await farmerService.listFarmers(query);
    return sendPaginated(res, {
      message: 'Farmers retrieved successfully',
      data: items,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const farmer = await farmerService.createFarmer(req.body);
    return sendSuccess(res, {
      status: 201,
      message: 'Farmer registered successfully',
      data: { farmer },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const farmer = await farmerService.getFarmerById(req.params.id, req.user);
    return sendSuccess(res, {
      message: 'Farmer retrieved successfully',
      data: { farmer },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const farmer = await farmerService.getMyFarmerProfile(req.user.id);
    return sendSuccess(res, {
      message: 'Farmer profile retrieved successfully',
      data: { farmer },
    });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const farmer = await farmerService.updateFarmer(req.params.id, req.body, req.user);
    return sendSuccess(res, {
      message: 'Farmer updated successfully',
      data: { farmer },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const farmer = await farmerService.updateFarmerStatus(req.params.id, req.body.isActive);
    return sendSuccess(res, {
      message: 'Farmer status updated successfully',
      data: { farmer },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getBookings(req, res, next) {
  try {
    const bookings = await farmerService.getFarmerBookings(req.params.id, req.user);
    return sendSuccess(res, {
      message: 'Farmer bookings retrieved successfully',
      data: { bookings },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getFields(req, res, next) {
  try {
    const fields = await fieldService.getFieldsByFarmerId(req.params.id, req.user);
    return sendSuccess(res, {
      message: 'Farmer fields retrieved successfully',
      data: { fields },
    });
  } catch (err) {
    return next(err);
  }
}
