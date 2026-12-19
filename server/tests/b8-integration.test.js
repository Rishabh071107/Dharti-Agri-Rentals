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
  OWNER: 'b8.owner@dhartiagri.local',
  MANAGER: 'b8.manager@dhartiagri.local',
  OPERATOR: 'b8.operator@dhartiagri.local',
  FARMER: 'b8.farmer@dhartiagri.local',
  MECHANIC: 'b8.mechanic@dhartiagri.local',
};

const users = {};
const tokens = {};
let operatorProfile;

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

describe('Phase B8 — End-to-End Financial & Operational Integration', () => {
  before(async () => {
    await prisma.payment.deleteMany({
      where: { invoice: { jobId: { startsWith: 'b8-e2e-job-' } } },
    });
    await prisma.invoice.deleteMany({
      where: { jobId: { startsWith: 'b8-e2e-job-' } },
    });
    await prisma.fuelRecord.deleteMany({
      where: { machineryId: 'b8-e2e-mach-001' },
    });
    await prisma.maintenanceRecord.deleteMany({
      where: { machineryId: 'b8-e2e-mach-001' },
    });
    await prisma.subsidyApplication.deleteMany({
      where: { machineryId: 'b8-e2e-mach-001' },
    });
    await prisma.payrollRecord.deleteMany({
      where: { operator: { employeeCode: 'OP-B8-E2E' } },
    });
    await prisma.operatorProfile.deleteMany({
      where: { employeeCode: 'OP-B8-E2E' },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });

    const passwordHash = await bcrypt.hash('Password123!', 10);
    for (const [key, role] of [
      ['OWNER', 'OWNER'],
      ['MANAGER', 'MANAGER'],
      ['OPERATOR', 'OPERATOR'],
      ['FARMER', 'FARMER'],
      ['MECHANIC', 'MECHANIC'],
    ]) {
      const user = await prisma.user.create({
        data: {
          name: `B8 ${key}`,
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

    operatorProfile = await prisma.operatorProfile.create({
      data: {
        userId: users.OPERATOR.id,
        employeeCode: 'OP-B8-E2E',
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
    await prisma.payment.deleteMany({
      where: { invoice: { jobId: { startsWith: 'b8-e2e-job-' } } },
    });
    await prisma.invoice.deleteMany({
      where: { jobId: { startsWith: 'b8-e2e-job-' } },
    });
    await prisma.fuelRecord.deleteMany({
      where: { machineryId: 'b8-e2e-mach-001' },
    });
    await prisma.maintenanceRecord.deleteMany({
      where: { machineryId: 'b8-e2e-mach-001' },
    });
    await prisma.subsidyApplication.deleteMany({
      where: { machineryId: 'b8-e2e-mach-001' },
    });
    await prisma.payrollRecord.deleteMany({
      where: { operator: { employeeCode: 'OP-B8-E2E' } },
    });
    await prisma.operatorProfile.deleteMany({
      where: { employeeCode: 'OP-B8-E2E' },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('executes the complete B1->B7 workflow from verified job to Owner analytics', async () => {
    // 1. Generate invoice from verified job (4 acres * 2000 = 8000)
    const invRes = await api('/invoices/generate/b8-e2e-job-001', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        jobContext: {
          jobNumber: 'JOB-B8-E2E-01',
          farmerId: users.FARMER.id,
          farmerUserId: users.FARMER.id,
          farmerName: 'B8 Farmer',
          farmerVillage: 'B8E2EVillage',
          machineryId: 'b8-e2e-mach-001',
          machineryName: 'B8 E2E Tractor',
          status: 'VERIFIED',
          completedArea: 4.0,
          areaUnit: 'ACRE',
          unitRate: 2000,
        },
      },
    });
    assert.equal(invRes.status, 201);
    const invoiceId = invRes.body.data.id;
    assert.equal(Number(invRes.body.data.totalAmount), 8000);

    // 2. Partial payment (3000) -> PARTIALLY_PAID, balance 5000
    const pay1 = await api('/payments', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        invoiceId,
        amount: 3000,
        paymentMethod: 'UPI',
        paymentReference: 'UPI-B8-001',
      },
    });
    assert.equal(pay1.status, 201);
    assert.equal(Number(pay1.body.data.invoice.balanceAmount), 5000);
    assert.equal(pay1.body.data.invoice.status, 'PARTIALLY_PAID');

    // 3. Remaining payment (5000) -> PAID, balance 0
    const pay2 = await api('/payments', {
      method: 'POST',
      token: tokens.OWNER,
      body: {
        invoiceId,
        amount: 5000,
        paymentMethod: 'BANK_TRANSFER',
        paymentReference: 'NEFT-B8-002',
      },
    });
    assert.equal(pay2.status, 201);
    assert.equal(Number(pay2.body.data.invoice.balanceAmount), 0);
    assert.equal(pay2.body.data.invoice.status, 'PAID');

    // 4. Fuel expenditure (15 L * 100 = 1500)
    const fuelRes = await api('/fuel', {
      method: 'POST',
      token: tokens.OPERATOR,
      body: {
        machineryId: 'b8-e2e-mach-001',
        machineryName: 'B8 E2E Tractor',
        jobId: 'b8-e2e-job-001',
        jobNumber: 'JOB-B8-E2E-01',
        quantityLitres: 15,
        pricePerLitre: 100,
      },
    });
    assert.equal(fuelRes.status, 201);
    assert.equal(Number(fuelRes.body.data.totalCost), 1500);

    // 5. Maintenance lifecycle (IN_PROGRESS blocks availability -> COMPLETED restores with cost 1200)
    const maintRes = await api('/maintenance', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        machineryId: 'b8-e2e-mach-001',
        machineryName: 'B8 E2E Tractor',
        maintenanceType: 'ROUTINE_SERVICE',
        description: 'Post-job service check',
        status: 'IN_PROGRESS',
        assignedMechanicId: users.MECHANIC.id,
      },
    });
    assert.equal(maintRes.status, 201);
    const maintId = maintRes.body.data.id;

    const blocked = await api('/maintenance/machinery/b8-e2e-mach-001/availability', {
      token: tokens.MANAGER,
    });
    assert.equal(blocked.body.data.isAllocatable, false);

    const completedMaint = await api(`/maintenance/${maintId}/complete`, {
      method: 'PATCH',
      token: tokens.MECHANIC,
      body: { cost: 1200, partsReplaced: 'Oil filter' },
    });
    assert.equal(completedMaint.status, 200);

    const restored = await api('/maintenance/machinery/b8-e2e-mach-001/availability', {
      token: tokens.MANAGER,
    });
    assert.equal(restored.body.data.isAllocatable, true);

    // 6. Operator Payroll (8 verified hrs * 300 = 2400) -> Owner approves & pays
    const payrollRes = await api('/payroll/calculate', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        operatorId: operatorProfile.id,
        periodStart: '2026-12-01T00:00:00.000Z',
        periodEnd: '2026-12-15T23:59:59.000Z',
        verifiedJobs: [
          {
            jobId: 'b8-e2e-job-001',
            jobNumber: 'JOB-B8-E2E-01',
            status: 'VERIFIED',
            verifiedHours: 8,
          },
        ],
      },
    });
    assert.equal(payrollRes.status, 201);
    const payrollId = payrollRes.body.data.id;
    assert.equal(Number(payrollRes.body.data.finalAmount), 2400);

    const approvePayroll = await api(`/payroll/${payrollId}/approve`, {
      method: 'PATCH',
      token: tokens.OWNER,
    });
    assert.equal(approvePayroll.status, 200);

    const payPayroll = await api(`/payroll/${payrollId}/pay`, {
      method: 'PATCH',
      token: tokens.OWNER,
      body: { paymentReference: 'PAYROLL-B8-01' },
    });
    assert.equal(payPayroll.status, 200);

    // 7. Subsidy Application -> Owner approves 200000 -> Owner records receipt 200000 + PDF upload
    const subRes = await api('/subsidies', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        schemeName: 'B8 E2E Mechanization Grant',
        machineryId: 'b8-e2e-mach-001',
        machineryName: 'B8 E2E Tractor',
        eligibleCost: 500000,
        subsidyPercentage: 40,
        status: 'SUBMITTED',
      },
    });
    assert.equal(subRes.status, 201);
    const subId = subRes.body.data.id;

    const appSub = await api(`/subsidies/${subId}/status`, {
      method: 'PATCH',
      token: tokens.OWNER,
      body: { status: 'APPROVED', approvedAmount: 180000 },
    });
    assert.equal(appSub.status, 200);

    const recSub = await api(`/subsidies/${subId}/status`, {
      method: 'PATCH',
      token: tokens.OWNER,
      body: { status: 'RECEIVED', receivedAmount: 180000 },
    });
    assert.equal(recSub.status, 200);

    // 8. Owner Dashboard Analytics reflects updated records for this machine & operator
    const analytics = await api(
      `/analytics/owner-dashboard?machineryId=b8-e2e-mach-001&operatorId=${operatorProfile.id}`,
      { token: tokens.OWNER }
    );
    assert.equal(analytics.status, 200);
    const { kpis } = analytics.body.data;
    assert.equal(Number(kpis.totalRevenue), 8000);
    assert.equal(Number(kpis.amountCollected), 8000);
    assert.equal(Number(kpis.outstandingPayments), 0);
    assert.equal(Number(kpis.fuelExpenditure), 1500);
    assert.equal(Number(kpis.maintenanceExpenditure), 1200);
    assert.equal(Number(kpis.payrollExpenditure), 2400);
    assert.equal(Number(kpis.subsidyReceived), 180000);
    assert.equal(Number(kpis.pendingSubsidy), 0);
  });
});
