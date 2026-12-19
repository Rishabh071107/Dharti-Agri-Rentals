import { sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import * as payrollService from './payroll.service.js';

export async function listOperators(_req, res, next) {
  try {
    const operators = await payrollService.listOperators();
    return sendSuccess(res, {
      status: 200,
      message: 'Operators retrieved successfully',
      data: operators,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listEligibleJobsForPayroll(_req, res, next) {
  try {
    const jobs = await payrollService.listEligibleJobsForPayroll();
    return sendSuccess(res, {
      status: 200,
      message: 'Eligible verified jobs retrieved successfully',
      data: jobs,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateOperatorWage(req, res, next) {
  try {
    const updated = await payrollService.updateOperatorWage({
      operatorId: req.params.operatorId,
      hourlyWage: req.body.hourlyWage,
      user: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Operator hourly wage updated successfully',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function calculatePayroll(req, res, next) {
  try {
    const created = await payrollService.calculatePayroll({
      payload: req.body,
      user: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, {
      status: 201,
      message: 'Payroll calculated successfully',
      data: created,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listPayrollRecords(req, res, next) {
  try {
    const { records, pagination } = await payrollService.listPayrollRecords({
      user: req.user,
      query: req.validatedQuery || req.query,
    });
    return sendPaginated(res, {
      status: 200,
      message: 'Payroll records retrieved successfully',
      data: records,
      pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPayrollById(req, res, next) {
  try {
    const record = await payrollService.getPayrollById({
      id: req.params.id,
      user: req.user,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Payroll record retrieved successfully',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
}

export async function approvePayroll(req, res, next) {
  try {
    const updated = await payrollService.approvePayroll({
      id: req.params.id,
      user: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Payroll approved successfully',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function payPayroll(req, res, next) {
  try {
    const updated = await payrollService.payPayroll({
      id: req.params.id,
      payload: req.body,
      user: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, {
      status: 200,
      message: 'Payroll payment recorded successfully',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPayrollSummary(req, res, next) {
  try {
    const summary = await payrollService.getPayrollSummary({ user: req.user });
    return sendSuccess(res, {
      status: 200,
      message: 'Payroll summary retrieved successfully',
      data: summary,
    });
  } catch (err) {
    return next(err);
  }
}
