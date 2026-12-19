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
  OWNER: 'inv.owner@dhartiagri.local',
  MANAGER: 'inv.manager@dhartiagri.local',
  OPERATOR: 'inv.operator@dhartiagri.local',
  FARMER_ONE: 'inv.farmer1@dhartiagri.local',
  FARMER_TWO: 'inv.farmer2@dhartiagri.local',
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

describe('Phase B1 — Invoice Management', () => {
  before(async () => {
    await prisma.auditLog.deleteMany({
      where: { entityType: 'Invoice' },
    });
    await prisma.invoice.deleteMany({
      where: { jobId: { startsWith: 'b1-test-job-' } },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });

    const passwordHash = await bcrypt.hash('Password123!', 10);
    const definitions = [
      ['OWNER', 'OWNER'],
      ['MANAGER', 'MANAGER'],
      ['OPERATOR', 'OPERATOR'],
      ['FARMER_ONE', 'FARMER'],
      ['FARMER_TWO', 'FARMER'],
    ];

    for (const [key, role] of definitions) {
      const user = await prisma.user.create({
        data: {
          name: `Test ${key}`,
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
  });

  after(async () => {
    await prisma.auditLog.deleteMany({
      where: { entityType: 'Invoice' },
    });
    await prisma.invoice.deleteMany({
      where: { jobId: { startsWith: 'b1-test-job-' } },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('rejects invoice generation for unverified or disputed jobs', async () => {
    const res = await api('/invoices/generate/b1-test-job-unverified', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        jobContext: {
          jobNumber: 'JOB-UNV-01',
          farmerId: users.FARMER_ONE.id,
          farmerUserId: users.FARMER_ONE.id,
          farmerName: 'Ramesh Farmer',
          machineryName: 'Mahindra 575 DI',
          status: 'DISPUTED',
          completedArea: 3.5,
          areaUnit: 'ACRE',
          unitRate: 1500,
        },
      },
    });

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('generates an invoice from a verified job with backend calculations and line items', async () => {
    const res = await api('/invoices/generate/b1-test-job-001', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        discount: 250,
        taxRate: 5,
        notes: 'Ploughing service verified by farmer',
        additionalItems: [
          {
            description: 'Operator Travel Surcharge',
            quantity: 1,
            unit: 'TRIP',
            unitRate: 500,
          },
        ],
        jobContext: {
          jobNumber: 'JOB-2026-001',
          farmerId: users.FARMER_ONE.id,
          farmerUserId: users.FARMER_ONE.id,
          farmerName: 'Ramesh Farmer',
          farmerVillage: 'Anandpur',
          machineryName: 'John Deere 5050D',
          status: 'VERIFIED',
          completedArea: 3.5,
          areaUnit: 'ACRE',
          unitRate: 1500,
        },
      },
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    const inv = res.body.data;
    assert.match(inv.invoiceNumber, /^INV-\d{4}-\d{4}$/);
    // 3.5 * 1500 = 5250 + 500 = 5750 subtotal; -250 discount = 5500; +5% tax = 275; total = 5775
    assert.equal(Number(inv.subtotal), 5750);
    assert.equal(Number(inv.discount), 250);
    assert.equal(Number(inv.taxAmount), 275);
    assert.equal(Number(inv.totalAmount), 5775);
    assert.equal(Number(inv.paidAmount), 0);
    assert.equal(Number(inv.balanceAmount), 5775);
    assert.equal(inv.status, 'ISSUED');
    assert.equal(inv.items.length, 2);
    assert.equal(Number(inv.items[0].unitRate), 1500);
  });

  it('prevents duplicate active invoice generation for the same job', async () => {
    const res = await api('/invoices/generate/b1-test-job-001', {
      method: 'POST',
      token: tokens.OWNER,
      body: {
        jobContext: {
          jobNumber: 'JOB-2026-001',
          farmerId: users.FARMER_ONE.id,
          farmerUserId: users.FARMER_ONE.id,
          farmerName: 'Ramesh Farmer',
          machineryName: 'John Deere 5050D',
          status: 'VERIFIED',
          completedArea: 3.5,
          areaUnit: 'ACRE',
          unitRate: 1800,
        },
      },
    });

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('enforces RBAC and farmer ownership on invoice endpoints', async () => {
    // Create an invoice for FARMER_TWO
    const genTwo = await api('/invoices/generate/b1-test-job-002', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        status: 'DRAFT',
        jobContext: {
          jobNumber: 'JOB-2026-002',
          farmerId: users.FARMER_TWO.id,
          farmerUserId: users.FARMER_TWO.id,
          farmerName: 'Mahesh Farmer',
          machineryName: 'Swaraj 744 FE',
          status: 'VERIFIED',
          completedArea: 2.0,
          areaUnit: 'ACRE',
          unitRate: 1200,
        },
      },
    });
    assert.equal(genTwo.status, 201);
    const farmerTwoInvoiceId = genTwo.body.data.id;

    // OPERATOR cannot access invoices
    const opList = await api('/invoices', { token: tokens.OPERATOR });
    assert.equal(opList.status, 403);

    // FARMER_ONE cannot generate invoices
    const farmerGen = await api('/invoices/generate/b1-test-job-003', {
      method: 'POST',
      token: tokens.FARMER_ONE,
      body: {},
    });
    assert.equal(farmerGen.status, 403);

    // FARMER_ONE lists only their own invoices
    const farmerOneList = await api('/invoices', { token: tokens.FARMER_ONE });
    assert.equal(farmerOneList.status, 200);
    assert.ok(farmerOneList.body.data.length >= 1);
    assert.ok(
      farmerOneList.body.data.every((inv) => inv.farmerId === users.FARMER_ONE.id)
    );

    // FARMER_ONE cannot view FARMER_TWO's invoice
    const forbiddenDetail = await api(`/invoices/${farmerTwoInvoiceId}`, {
      token: tokens.FARMER_ONE,
    });
    assert.equal(forbiddenDetail.status, 403);
  });

  it('supports filtering by jobId, status, and status transitions with validation', async () => {
    const listRes = await api('/invoices?jobId=b1-test-job-002&status=DRAFT', {
      token: tokens.OWNER,
    });
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);
    const draftId = listRes.body.data[0].id;

    // DRAFT -> ISSUED
    const issueRes = await api(`/invoices/${draftId}/status`, {
      method: 'PATCH',
      token: tokens.MANAGER,
      body: { status: 'ISSUED', reason: 'Verified and sent to farmer' },
    });
    assert.equal(issueRes.status, 200);
    assert.equal(issueRes.body.data.status, 'ISSUED');

    // Invalid transition ISSUED -> DRAFT
    const invalidRes = await api(`/invoices/${draftId}/status`, {
      method: 'PATCH',
      token: tokens.MANAGER,
      body: { status: 'DRAFT' },
    });
    assert.equal(invalidRes.status, 409);

    // Summary endpoint
    const summaryRes = await api('/invoices/summary', { token: tokens.OWNER });
    assert.equal(summaryRes.status, 200);
    assert.ok(Number(summaryRes.body.data.totalInvoiced) >= 8175);
  });

  it('allows OWNER/MANAGER to edit and delete unpaid invoices while blocking FARMER', async () => {
    const genRes = await api('/invoices/generate/b1-test-job-004', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        jobContext: {
          jobNumber: 'JOB-2026-004',
          farmerId: users.FARMER_ONE.id,
          farmerUserId: users.FARMER_ONE.id,
          farmerName: 'Ramesh Farmer',
          machineryName: 'Sonalika DI 745',
          status: 'VERIFIED',
          completedArea: 2.0,
          areaUnit: 'ACRE',
          unitRate: 1000,
        },
      },
    });
    assert.equal(genRes.status, 201);
    const invId = genRes.body.data.id;

    // FARMER cannot edit or delete
    const farmerEdit = await api(`/invoices/${invId}`, {
      method: 'PATCH',
      token: tokens.FARMER_ONE,
      body: { discount: 100 },
    });
    assert.equal(farmerEdit.status, 403);

    const farmerDelete = await api(`/invoices/${invId}`, {
      method: 'DELETE',
      token: tokens.FARMER_ONE,
    });
    assert.equal(farmerDelete.status, 403);

    // MANAGER can edit discount/tax/notes and backend recalculates totalAmount
    const editRes = await api(`/invoices/${invId}`, {
      method: 'PATCH',
      token: tokens.MANAGER,
      body: { discount: 200, taxRate: 10, notes: 'Updated discount' },
    });
    assert.equal(editRes.status, 200);
    // 2000 - 200 = 1800 + 10% (180) = 1980
    assert.equal(Number(editRes.body.data.totalAmount), 1980);
    assert.equal(Number(editRes.body.data.balanceAmount), 1980);

    // OWNER can delete unpaid invoice
    const deleteRes = await api(`/invoices/${invId}`, {
      method: 'DELETE',
      token: tokens.OWNER,
    });
    assert.equal(deleteRes.status, 200);

    const fetchDeleted = await api(`/invoices/${invId}`, { token: tokens.OWNER });
    assert.equal(fetchDeleted.status, 404);
  });
});
