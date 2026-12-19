import { sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import * as paymentService from './payment.service.js';

export async function recordPayment(req, res, next) {
  try {
    const result = await paymentService.recordPayment({
      payload: req.body,
      user: req.user,
      ipAddress: req.ip,
    });

    return sendSuccess(res, {
      status: 201,
      message: 'Payment recorded successfully',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listPayments(req, res, next) {
  try {
    const { payments, pagination } = await paymentService.listPayments({
      user: req.user,
      query: req.validatedQuery || req.query,
    });

    return sendPaginated(res, {
      status: 200,
      message: 'Payments retrieved successfully',
      data: payments,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPaymentById(req, res, next) {
  try {
    const payment = await paymentService.getPaymentById({
      id: req.params.id,
      user: req.user,
    });

    return sendSuccess(res, {
      status: 200,
      message: 'Payment retrieved successfully',
      data: payment,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPaymentsByInvoice(req, res, next) {
  try {
    const data = await paymentService.getPaymentsByInvoice({
      invoiceId: req.params.invoiceId,
      user: req.user,
    });

    return sendSuccess(res, {
      status: 200,
      message: 'Invoice payment history retrieved successfully',
      data,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getOutstandingInvoices(req, res, next) {
  try {
    const { invoices, pagination } = await paymentService.getOutstandingInvoices({
      user: req.user,
      query: req.validatedQuery || req.query,
    });

    return sendPaginated(res, {
      status: 200,
      message: 'Outstanding invoices retrieved successfully',
      data: invoices,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPaymentSummary(req, res, next) {
  try {
    const summary = await paymentService.getPaymentSummary({
      user: req.user,
    });

    return sendSuccess(res, {
      status: 200,
      message: 'Payment summary retrieved successfully',
      data: summary,
    });
  } catch (err) {
    return next(err);
  }
}
