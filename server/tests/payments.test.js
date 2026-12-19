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
  OWNER: 'pay.owner@dhartiagri.local',
  MANAGER: 'pay.manager@dhartiagri.local',
  OPERATOR: 'pay.operator@dhartiagri.local',
  FARMER_ONE: 'pay.farmer1@dhartiagri.local',
  FARMER_TWO: 'pay.farmer2@dhartiagri.local',
};

const users = {};
const tokens = {};
let invoiceOneId;
let invoiceTwoId;
let draftInvoiceId;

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

describe('Phase B2 — Payment Management', () => {
  before(async () => {
    await prisma.payment.deleteMany({
      where: { invoice: { jobId: { startsWith: 'b2-test-job-' } } },
    });
    await prisma.auditLog.deleteMany({
      where: { entityType: { in: ['Invoice', 'Payment'] } },
    });
    await prisma.invoice.deleteMany({
      where: { jobId: { startsWith: 'b2-test-job-' } },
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
          name: `Pay ${key}`,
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

    const inv1 = await api('/invoices/generate/b2-test-job-001', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        jobContext: {
          jobNumber: 'JOB-B2-001',
          farmerId: users.FARMER_ONE.id,
          farmerUserId: users.FARMER_ONE.id,
          farmerName: 'Pay Farmer One',
          machineryName: 'John Deere 5050D',
          status: 'VERIFIED',
          completedArea: 3.0,
          areaUnit: 'ACRE',
          unitRate: 1500,
        },
      },
    });
    invoiceOneId = inv1.body.data.id; // Total = 4500.00

    const inv2 = await api('/invoices/generate/b2-test-job-002', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        jobContext: {
          jobNumber: 'JOB-B2-002',
          farmerId: users.FARMER_TWO.id,
          farmerUserId: users.FARMER_TWO.id,
          farmerName: 'Pay Farmer Two',
          machineryName: 'Mahindra 575',
          status: 'VERIFIED',
          completedArea: 2.0,
          areaUnit: 'ACRE',
          unitRate: 1000,
        },
      },
    });
    invoiceTwoId = inv2.body.data.id; // Total = 2000.00

    const invDraft = await api('/invoices/generate/b2-test-job-003', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        status: 'DRAFT',
        jobContext: {
          jobNumber: 'JOB-B2-003',
          farmerId: users.FARMER_ONE.id,
          farmerUserId: users.FARMER_ONE.id,
          farmerName: 'Pay Farmer One',
          machineryName: 'Swaraj 744',
          status: 'VERIFIED',
          completedArea: 1.0,
          areaUnit: 'ACRE',
          unitRate: 1000,
        },
      },
    });
    draftInvoiceId = invDraft.body.data.id;
  });

  after(async () => {
    await prisma.payment.deleteMany({
      where: { invoice: { jobId: { startsWith: 'b2-test-job-' } } },
    });
    await prisma.auditLog.deleteMany({
      where: { entityType: { in: ['Invoice', 'Payment'] } },
    });
    await prisma.invoice.deleteMany({
      where: { jobId: { startsWith: 'b2-test-job-' } },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('records a partial payment and updates invoice balance and status on the backend', async () => {
    const res = await api('/payments', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        invoiceId: invoiceOneId,
        amount: 2000,
        paymentMethod: 'UPI',
        paymentReference: 'UPI-B2-001',
        idempotencyKey: 'idem-b2-001',
      },
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.match(res.body.data.payment.paymentNumber, /^PAY-\d{4}-\d{4}$/);
    assert.equal(Number(res.body.data.payment.amount), 2000);
    assert.equal(Number(res.body.data.invoice.paidAmount), 2000);
    assert.equal(Number(res.body.data.invoice.balanceAmount), 2500);
    assert.equal(res.body.data.invoice.status, 'PARTIALLY_PAID');
  });

  it('prevents duplicate payment submissions and overpayments', async () => {
    // Duplicate idempotencyKey
    const dupKey = await api('/payments', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        invoiceId: invoiceOneId,
        amount: 500,
        paymentMethod: 'CASH',
        idempotencyKey: 'idem-b2-001',
      },
    });
    assert.equal(dupKey.status, 409);

    // Duplicate reference for same invoice + method
    const dupRef = await api('/payments', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        invoiceId: invoiceOneId,
        amount: 500,
        paymentMethod: 'UPI',
        paymentReference: 'UPI-B2-001',
      },
    });
    assert.equal(dupRef.status, 409);

    // Overpayment (> 2500 remaining)
    const overpay = await api('/payments', {
      method: 'POST',
      token: tokens.OWNER,
      body: {
        invoiceId: invoiceOneId,
        amount: 3000,
        paymentMethod: 'CASH',
      },
    });
    assert.equal(overpay.status, 409);

    // Payment on DRAFT invoice
    const draftPay = await api('/payments', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        invoiceId: draftInvoiceId,
        amount: 500,
        paymentMethod: 'CASH',
      },
    });
    assert.equal(draftPay.status, 409);
  });

  it('completes remaining balance with a second payment and marks invoice PAID', async () => {
    const res = await api('/payments', {
      method: 'POST',
      token: tokens.OWNER,
      body: {
        invoiceId: invoiceOneId,
        amount: 2500,
        paymentMethod: 'BANK_TRANSFER',
        paymentReference: 'NEFT-B2-002',
      },
    });

    assert.equal(res.status, 201);
    assert.equal(Number(res.body.data.invoice.paidAmount), 4500);
    assert.equal(Number(res.body.data.invoice.balanceAmount), 0);
    assert.equal(res.body.data.invoice.status, 'PAID');

    // Further payment on PAID invoice rejected
    const afterPaid = await api('/payments', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        invoiceId: invoiceOneId,
        amount: 100,
        paymentMethod: 'CASH',
      },
    });
    assert.equal(afterPaid.status, 409);

    // Verify invoice payment history endpoint
    const historyRes = await api(`/payments/invoice/${invoiceOneId}`, {
      token: tokens.FARMER_ONE,
    });
    assert.equal(historyRes.status, 200);
    assert.equal(historyRes.body.data.payments.length, 2);
  });

  it('enforces RBAC and farmer ownership on payment endpoints', async () => {
    const payTwo = await api('/payments', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        invoiceId: invoiceTwoId,
        amount: 500,
        paymentMethod: 'CASH',
      },
    });
    assert.equal(payTwo.status, 201);
    const paymentTwoId = payTwo.body.data.payment.id;

    // OPERATOR blocked
    const opRes = await api('/payments', { token: tokens.OPERATOR });
    assert.equal(opRes.status, 403);

    // FARMER cannot record payments
    const farmerPost = await api('/payments', {
      method: 'POST',
      token: tokens.FARMER_ONE,
      body: {
        invoiceId: invoiceTwoId,
        amount: 100,
        paymentMethod: 'CASH',
      },
    });
    assert.equal(farmerPost.status, 403);

    // FARMER_ONE cannot view FARMER_TWO's payment receipt
    const forbiddenReceipt = await api(`/payments/${paymentTwoId}`, {
      token: tokens.FARMER_ONE,
    });
    assert.equal(forbiddenReceipt.status, 403);

    // Outstanding & summary endpoints
    const outRes = await api('/payments/outstanding', { token: tokens.MANAGER });
    assert.equal(outRes.status, 200);
    assert.ok(outRes.body.data.some((inv) => inv.id === invoiceTwoId));
    assert.ok(!outRes.body.data.some((inv) => inv.id === invoiceOneId));

    const sumRes = await api('/payments/summary', { token: tokens.OWNER });
    assert.equal(sumRes.status, 200);
    assert.ok(Number(sumRes.body.data.totalCollected) >= 5000);
  });
});
