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
  OWNER: 'anl.owner@dhartiagri.local',
  MANAGER: 'anl.manager@dhartiagri.local',
  OPERATOR: 'anl.operator@dhartiagri.local',
  FARMER: 'anl.farmer@dhartiagri.local',
};

const users = {};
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

describe('Phase B7 — Business Analytics & Owner Dashboard', () => {
  before(async () => {
    await prisma.payment.deleteMany({
      where: { invoice: { jobId: { startsWith: 'b7-test-job-' } } },
    });
    await prisma.invoice.deleteMany({
      where: { jobId: { startsWith: 'b7-test-job-' } },
    });
    await prisma.fuelRecord.deleteMany({
      where: { machineryId: 'b7-test-mach-001' },
    });
    await prisma.maintenanceRecord.deleteMany({
      where: { machineryId: 'b7-test-mach-001' },
    });
    await prisma.subsidyApplication.deleteMany({
      where: { machineryId: 'b7-test-mach-001' },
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
    ]) {
      const user = await prisma.user.create({
        data: {
          name: `Anl ${key}`,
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

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api/v1`;
        resolve();
      });
    });

    // Seed isolated B7 records with unique village 'B7TestVillage'
    const inv = await api('/invoices/generate/b7-test-job-001', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        jobContext: {
          jobNumber: 'JOB-B7-001',
          farmerId: users.FARMER.id,
          farmerUserId: users.FARMER.id,
          farmerName: 'Anl Farmer',
          farmerVillage: 'B7TestVillage',
          machineryId: 'b7-test-mach-001',
          machineryName: 'B7 Harvester',
          status: 'VERIFIED',
          completedArea: 5.0,
          areaUnit: 'ACRE',
          unitRate: 2000,
        },
      },
    });
    const invId = inv.body.data.id; // 10,000.00

    // Partial payment of 4,000.00 (so collected = 4000, outstanding = 6000)
    await api('/payments', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        invoiceId: invId,
        amount: 4000,
        paymentMethod: 'UPI',
      },
    });

    // Fuel = 1000, Maintenance = 500, Pending Subsidy = 50000 (not income!)
    await api('/fuel', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        machineryId: 'b7-test-mach-001',
        machineryName: 'B7 Harvester',
        quantityLitres: 10,
        pricePerLitre: 100,
      },
    });

    const maint = await api('/maintenance', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        machineryId: 'b7-test-mach-001',
        machineryName: 'B7 Harvester',
        maintenanceType: 'ROUTINE_SERVICE',
        description: 'B7 filter check',
        cost: 500,
      },
    });
    await api(`/maintenance/${maint.body.data.id}/complete`, {
      method: 'PATCH',
      token: tokens.MANAGER,
      body: { cost: 500 },
    });

    await api('/subsidies', {
      method: 'POST',
      token: tokens.OWNER,
      body: {
        schemeName: 'B7 Test Scheme',
        machineryId: 'b7-test-mach-001',
        machineryName: 'B7 Harvester',
        eligibleCost: 100000,
        appliedAmount: 50000,
        status: 'SUBMITTED',
      },
    });
  });

  after(async () => {
    await prisma.payment.deleteMany({
      where: { invoice: { jobId: { startsWith: 'b7-test-job-' } } },
    });
    await prisma.invoice.deleteMany({
      where: { jobId: { startsWith: 'b7-test-job-' } },
    });
    await prisma.fuelRecord.deleteMany({
      where: { machineryId: 'b7-test-mach-001' },
    });
    await prisma.maintenanceRecord.deleteMany({
      where: { machineryId: 'b7-test-mach-001' },
    });
    await prisma.subsidyApplication.deleteMany({
      where: { machineryId: 'b7-test-mach-001' },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('computes real filtered analytics distinguishing revenue, collected cash, expenses, and pending subsidy', async () => {
    const res = await api(
      '/analytics/owner-dashboard?machineryId=b7-test-mach-001&village=B7TestVillage',
      { token: tokens.OWNER }
    );

    assert.equal(res.status, 200);
    const { kpis } = res.body.data;
    assert.equal(Number(kpis.totalRevenue), 10000);
    assert.equal(Number(kpis.amountCollected), 4000);
    assert.equal(Number(kpis.outstandingPayments), 6000);
    assert.equal(Number(kpis.fuelExpenditure), 1000);
    assert.equal(Number(kpis.maintenanceExpenditure), 500);
    assert.equal(Number(kpis.subsidyReceived), 0);
    assert.equal(Number(kpis.pendingSubsidy), 50000);
    assert.equal(res.body.data.villageDemand[0].village, 'B7TestVillage');
  });

  it('returns clean empty metrics when no records match date/village filters', async () => {
    const res = await api(
      '/analytics/owner-dashboard?preset=CUSTOM&fromDate=2020-01-01&toDate=2020-01-31&village=NonExistentVillage',
      { token: tokens.OWNER }
    );

    assert.equal(res.status, 200);
    assert.equal(Number(res.body.data.kpis.totalRevenue), 0);
    assert.equal(Number(res.body.data.kpis.amountCollected), 0);
    assert.equal(res.body.data.revenueTrends.length, 0);
  });

  it('enforces RBAC between OWNER, MANAGER, OPERATOR, and FARMER', async () => {
    // MANAGER allowed on manager-dashboard, blocked on owner-dashboard
    const mgrOk = await api('/analytics/manager-dashboard', { token: tokens.MANAGER });
    assert.equal(mgrOk.status, 200);

    const mgrOwnerForbidden = await api('/analytics/owner-dashboard', { token: tokens.MANAGER });
    assert.equal(mgrOwnerForbidden.status, 403);

    const mgrRevForbidden = await api('/analytics/revenue', { token: tokens.MANAGER });
    assert.equal(mgrRevForbidden.status, 403);

    // FARMER and OPERATOR blocked
    const farmerRes = await api('/analytics/manager-dashboard', { token: tokens.FARMER });
    assert.equal(farmerRes.status, 403);

    const opRes = await api('/analytics/owner-dashboard', { token: tokens.OPERATOR });
    assert.equal(opRes.status, 403);
  });
});
