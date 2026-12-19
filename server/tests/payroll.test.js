import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';
import { env } from '../src/config/env.js';

let server;
let baseUrl;

const testEmails = {
  OWNER: 'payr.owner@dhartiagri.local',
  MANAGER: 'payr.manager@dhartiagri.local',
  OPERATOR_ONE: 'payr.op1@dhartiagri.local',
  OPERATOR_TWO: 'payr.op2@dhartiagri.local',
  FARMER: 'payr.farmer@dhartiagri.local',
};

const users = {};
const operators = {};
const tokens = {};

async function api(path, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, body: data };
}

describe('Phase B5 — Operator Payroll Management', () => {
  before(async () => {
    await prisma.payrollRecord.deleteMany({
      where: {
        operator: { employeeCode: { in: ['OP-B5-01', 'OP-B5-02'] } },
      },
    });
    await prisma.operatorProfile.deleteMany({
      where: { employeeCode: { in: ['OP-B5-01', 'OP-B5-02'] } },
    });
    await prisma.auditLog.deleteMany({
      where: { entityType: { in: ['PayrollRecord', 'OperatorProfile'] } },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });

    const passwordHash = await bcrypt.hash('Password123!', 10);
    const definitions = [
      ['OWNER', 'OWNER'],
      ['MANAGER', 'MANAGER'],
      ['OPERATOR_ONE', 'OPERATOR'],
      ['OPERATOR_TWO', 'OPERATOR'],
      ['FARMER', 'FARMER'],
    ];

    for (const [key, role] of definitions) {
      const user = await prisma.user.create({
        data: {
          name: `Payr ${key}`,
          email: testEmails[key],
          passwordHash,
          role,
          isActive: true,
        },
      });
      users[key] = user;
      tokens[key] = jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
        expiresIn: '1h',
      });
    }

    operators.ONE = await prisma.operatorProfile.create({
      data: {
        userId: users.OPERATOR_ONE.id,
        employeeCode: 'OP-B5-01',
        hourlyWage: 200,
        isAvailable: true,
      },
    });
    operators.TWO = await prisma.operatorProfile.create({
      data: {
        userId: users.OPERATOR_TWO.id,
        employeeCode: 'OP-B5-02',
        hourlyWage: 300,
        isAvailable: true,
      },
    });

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api/v1`;
        resolve();
      });
    });
  });

  after(async () => {
    await prisma.payrollRecord.deleteMany({
      where: {
        operator: { employeeCode: { in: ['OP-B5-01', 'OP-B5-02'] } },
      },
    });
    await prisma.operatorProfile.deleteMany({
      where: { employeeCode: { in: ['OP-B5-01', 'OP-B5-02'] } },
    });
    await prisma.auditLog.deleteMany({
      where: { entityType: { in: ['PayrollRecord', 'OperatorProfile'] } },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('rejects unverified or disputed jobs in payroll calculation', async () => {
    const res = await api('/payroll/calculate', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        operatorId: operators.ONE.id,
        periodStart: '2026-12-01T00:00:00.000Z',
        periodEnd: '2026-12-15T23:59:59.000Z',
        verifiedJobs: [
          {
            jobId: 'b5-job-disputed',
            jobNumber: 'JOB-B5-DISP',
            status: 'DISPUTED',
            verifiedHours: 5,
          },
        ],
      },
    });

    assert.equal(res.status, 409);
  });

  it('calculates payroll from verified hours, preserves historical wage snapshot, and supports approve -> pay', async () => {
    // Configure wage to 250/hr
    const wageRes = await api(`/payroll/operators/${operators.ONE.id}/wage`, {
      method: 'PATCH',
      token: tokens.OWNER,
      body: { hourlyWage: 250 },
    });
    assert.equal(wageRes.status, 200);
    assert.equal(Number(wageRes.body.data.hourlyWage), 250);

    const calcRes = await api('/payroll/calculate', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        operatorId: operators.ONE.id,
        periodStart: '2026-12-01T00:00:00.000Z',
        periodEnd: '2026-12-15T23:59:59.000Z',
        adjustments: 150,
        adjustmentReason: 'Field travel allowance',
        verifiedJobs: [
          {
            jobId: 'b5-job-001',
            jobNumber: 'JOB-B5-001',
            status: 'VERIFIED',
            verifiedHours: 6.5,
          },
          {
            jobId: 'b5-job-002',
            jobNumber: 'JOB-B5-002',
            status: 'VERIFIED',
            verifiedHours: 3.5,
          },
        ],
      },
    });

    assert.equal(calcRes.status, 201);
    const payroll = calcRes.body.data;
    assert.match(payroll.payrollNumber, /^PAYROLL-\d{4}-\d{4}$/);
    // 10 hrs * 250 = 2500 gross + 150 adjustment = 2650 final
    assert.equal(Number(payroll.totalVerifiedHours), 10);
    assert.equal(Number(payroll.hourlyRateSnapshot), 250);
    assert.equal(Number(payroll.grossAmount), 2500);
    assert.equal(Number(payroll.finalAmount), 2650);
    assert.equal(payroll.items.length, 2);

    // Changing operator wage afterwards must NOT alter historical payroll snapshot
    await api(`/payroll/operators/${operators.ONE.id}/wage`, {
      method: 'PATCH',
      token: tokens.OWNER,
      body: { hourlyWage: 400 },
    });

    const fetchedAfterWageChange = await api(`/payroll/${payroll.id}`, {
      token: tokens.OWNER,
    });
    assert.equal(Number(fetchedAfterWageChange.body.data.hourlyRateSnapshot), 250);
    assert.equal(Number(fetchedAfterWageChange.body.data.finalAmount), 2650);

    // MANAGER cannot approve, pay, or configure wages (OWNER only)
    const mgrApprove = await api(`/payroll/${payroll.id}/approve`, {
      method: 'PATCH',
      token: tokens.MANAGER,
    });
    assert.equal(mgrApprove.status, 403);

    const mgrWage = await api(`/payroll/operators/${operators.ONE.id}/wage`, {
      method: 'PATCH',
      token: tokens.MANAGER,
      body: { hourlyWage: 999 },
    });
    assert.equal(mgrWage.status, 403);

    // OWNER approves and pays
    const approveRes = await api(`/payroll/${payroll.id}/approve`, {
      method: 'PATCH',
      token: tokens.OWNER,
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.status, 'APPROVED');

    const mgrPay = await api(`/payroll/${payroll.id}/pay`, {
      method: 'PATCH',
      token: tokens.MANAGER,
      body: { paymentReference: 'UNAUTHORIZED' },
    });
    assert.equal(mgrPay.status, 403);

    const payRes = await api(`/payroll/${payroll.id}/pay`, {
      method: 'PATCH',
      token: tokens.OWNER,
      body: { paymentReference: 'BANK-PAYROLL-01' },
    });
    assert.equal(payRes.status, 200);
    assert.equal(payRes.body.data.status, 'PAID');
  });

  it('prevents duplicate job inclusion and overlapping payroll periods', async () => {
    const overlapRes = await api('/payroll/calculate', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        operatorId: operators.ONE.id,
        periodStart: '2026-12-10T00:00:00.000Z',
        periodEnd: '2026-12-20T23:59:59.000Z',
        verifiedJobs: [
          {
            jobId: 'b5-job-003',
            status: 'VERIFIED',
            verifiedHours: 4,
          },
        ],
      },
    });
    assert.equal(overlapRes.status, 409);

    const dupJobRes = await api('/payroll/calculate', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        operatorId: operators.TWO.id,
        periodStart: '2026-12-01T00:00:00.000Z',
        periodEnd: '2026-12-15T23:59:59.000Z',
        verifiedJobs: [
          {
            jobId: 'b5-job-001',
            status: 'VERIFIED',
            verifiedHours: 4,
          },
        ],
      },
    });
    assert.equal(dupJobRes.status, 409);
  });

  it('enforces RBAC and operator scoping on payroll endpoints', async () => {
    const farmerRes = await api('/payroll', { token: tokens.FARMER });
    assert.equal(farmerRes.status, 403);

    // OPERATOR_ONE cannot configure wages or calculate payroll
    const opWage = await api(`/payroll/operators/${operators.ONE.id}/wage`, {
      method: 'PATCH',
      token: tokens.OPERATOR_ONE,
      body: { hourlyWage: 999 },
    });
    assert.equal(opWage.status, 403);

    // OPERATOR_ONE sees own payroll, OPERATOR_TWO cannot view OPERATOR_ONE's payroll
    const opOneList = await api('/payroll', { token: tokens.OPERATOR_ONE });
    assert.equal(opOneList.status, 200);
    assert.equal(opOneList.body.data.length, 1);

    const opTwoForbidden = await api(`/payroll/${opOneList.body.data[0].id}`, {
      token: tokens.OPERATOR_TWO,
    });
    assert.equal(opTwoForbidden.status, 403);
  });
});
