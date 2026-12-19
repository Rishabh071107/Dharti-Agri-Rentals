import { sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import * as invoiceService from './invoice.service.js';

export async function generateInvoice(req, res, next) {
  try {
    const invoice = await invoiceService.generateInvoice({
      jobId: req.params.jobId,
      user: req.user,
      payload: req.body,
      ipAddress: req.ip,
    });

    return sendSuccess(res, {
      status: 201,
      message: 'Invoice generated successfully',
      data: invoice,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listInvoices(req, res, next) {
  try {
    const { invoices, pagination } = await invoiceService.listInvoices({
      user: req.user,
      query: req.validatedQuery || req.query,
    });

    return sendPaginated(res, {
      status: 200,
      message: 'Invoices retrieved successfully',
      data: invoices,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getInvoiceSummary(req, res, next) {
  try {
    const summary = await invoiceService.getInvoiceSummary({
      user: req.user,
    });

    return sendSuccess(res, {
      status: 200,
      message: 'Invoice summary retrieved successfully',
      data: summary,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listFarmersForInvoicing(_req, res, next) {
  try {
    const farmers = await invoiceService.listFarmersForInvoicing();
    return sendSuccess(res, {
      status: 200,
      message: 'Farmers retrieved successfully',
      data: farmers,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listMachineryForInvoicing(_req, res, next) {
  try {
    const machinery = await invoiceService.listMachineryForInvoicing();
    return sendSuccess(res, {
      status: 200,
      message: 'Machinery retrieved successfully',
      data: machinery,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getInvoiceById(req, res, next) {
  try {
    const invoice = await invoiceService.getInvoiceById({
      id: req.params.id,
      user: req.user,
    });

    return sendSuccess(res, {
      status: 200,
      message: 'Invoice retrieved successfully',
      data: invoice,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getInvoiceItems(req, res, next) {
  try {
    const items = await invoiceService.getInvoiceItems({
      id: req.params.id,
      user: req.user,
    });

    return sendSuccess(res, {
      status: 200,
      message: 'Invoice items retrieved successfully',
      data: items,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getInvoicePayments(req, res, next) {
  try {
    const payments = await invoiceService.getInvoicePayments({
      id: req.params.id,
      user: req.user,
    });

    return sendSuccess(res, {
      status: 200,
      message: 'Invoice payments retrieved successfully',
      data: payments,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateInvoiceStatus(req, res, next) {
  try {
    const updated = await invoiceService.updateInvoiceStatus({
      id: req.params.id,
      status: req.body.status,
      reason: req.body.reason,
      user: req.user,
      ipAddress: req.ip,
    });

    return sendSuccess(res, {
      status: 200,
      message: 'Invoice status updated successfully',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateInvoice(req, res, next) {
  try {
    const updated = await invoiceService.updateInvoice({
      id: req.params.id,
      payload: req.body,
      user: req.user,
      ipAddress: req.ip,
    });

    return sendSuccess(res, {
      status: 200,
      message: 'Invoice updated successfully',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteInvoice(req, res, next) {
  try {
    const deleted = await invoiceService.deleteInvoice({
      id: req.params.id,
      user: req.user,
      ipAddress: req.ip,
    });

    return sendSuccess(res, {
      status: 200,
      message: 'Invoice deleted successfully',
      data: deleted,
    });
  } catch (err) {
    return next(err);
  }
}
