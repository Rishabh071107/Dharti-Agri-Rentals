import { sendSuccess, sendPaginated } from '../../utils/apiResponse.js';
import * as bookingService from './booking.service.js';

export async function list(req, res, next) {
  try {
    const query = req.validatedQuery || req.query;
    const { items, pagination } = await bookingService.listBookings(query, req.user);
    return sendPaginated(res, {
      message: 'Bookings retrieved successfully',
      data: items,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const booking = await bookingService.createBooking(req.body, req.user);
    return sendSuccess(res, {
      status: 201,
      message: 'Booking created successfully',
      data: { booking },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const booking = await bookingService.getBookingById(req.params.id, req.user);
    return sendSuccess(res, {
      message: 'Booking retrieved successfully',
      data: { booking },
    });
  } catch (err) {
    return next(err);
  }
}

export async function update(req, res, next) {
  try {
    const booking = await bookingService.updateBooking(req.params.id, req.body, req.user);
    return sendSuccess(res, {
      message: 'Booking updated successfully',
      data: { booking },
    });
  } catch (err) {
    return next(err);
  }
}

export async function approve(req, res, next) {
  try {
    const booking = await bookingService.approveBooking(req.params.id, req.user);
    return sendSuccess(res, {
      message: 'Booking approved successfully',
      data: { booking },
    });
  } catch (err) {
    return next(err);
  }
}

export async function reject(req, res, next) {
  try {
    const booking = await bookingService.rejectBooking(
      req.params.id,
      req.body.rejectionReason,
      req.user
    );
    return sendSuccess(res, {
      message: 'Booking rejected successfully',
      data: { booking },
    });
  } catch (err) {
    return next(err);
  }
}

export async function cancel(req, res, next) {
  try {
    const booking = await bookingService.cancelBooking(req.params.id, req.user);
    return sendSuccess(res, {
      message: 'Booking cancelled successfully',
      data: { booking },
    });
  } catch (err) {
    return next(err);
  }
}
