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
  OWNER: 'sub.owner@dhartiagri.local',
  MANAGER: 'sub.manager@dhartiagri.local',
  OPERATOR: 'sub.operator@dhartiagri.local',
  FARMER: 'sub.farmer@dhartiagri.local',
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

describe('Phase B6 — Subsidy Management', () => {
  before(async () => {
    await prisma.subsidyApplication.deleteMany({
      where: { machineryId: { startsWith: 'b6-test-mach-' } },
    });
    await prisma.auditLog.deleteMany({
      where: { entityType: 'SubsidyApplication' },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });

    const passwordHash = await bcrypt.hash('Password123!', 10);
    const definitions = [
      ['OWNER', 'OWNER'],
      ['MANAGER', 'MANAGER'],
      ['OPERATOR', 'OPERATOR'],
      ['FARMER', 'FARMER'],
    ];

    for (const [key, role] of definitions) {
      const user = await prisma.user.create({
        data: {
          name: `Sub ${key}`,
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
    await prisma.subsidyApplication.deleteMany({
      where: { machineryId: { startsWith: 'b6-test-mach-' } },
    });
    await prisma.auditLog.deleteMany({
      where: { entityType: 'SubsidyApplication' },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('creates subsidy application with distinct applied, pending, and received amounts', async () => {
    const beforeSum = await api('/subsidies/summary', { token: tokens.OWNER });
    const receivedBefore = Number(beforeSum.body.data.totalReceived);

    const res = await api('/subsidies', {
      method: 'POST',
      token: tokens.OWNER,
      body: {
        schemeName: 'SMAM Agricultural Mechanization Scheme',
        machineryId: 'b6-test-mach-001',
        machineryName: 'Combine Harvester CH-1',
        eligibleCost: 1000000,
        subsidyPercentage: 40,
        status: 'SUBMITTED',
      },
    });

    assert.equal(res.status, 201);
    const appData = res.body.data;
    assert.match(appData.applicationNumber, /^SUB-\d{4}-\d{4}$/);
    assert.equal(Number(appData.appliedAmount), 400000);
    assert.equal(appData.approvedAmount, null);
    assert.equal(Number(appData.receivedAmount), 0);
    assert.equal(Number(appData.pendingAmount), 400000);

    // Pending subsidy must NOT appear in totalReceived
    const sumRes = await api('/subsidies/summary', { token: tokens.OWNER });
    assert.equal(sumRes.status, 200);
    assert.ok(Number(sumRes.body.data.totalPending) >= 400000);
    assert.equal(Number(sumRes.body.data.totalReceived), receivedBefore);
  });

  it('validates status transitions and keeps approved vs received amounts separate', async () => {
    const createRes = await api('/subsidies', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        schemeName: 'State Tractor Subsidy',
        machineryId: 'b6-test-mach-002',
        machineryName: 'John Deere 5050D',
        eligibleCost: 800000,
        appliedAmount: 300000,
        status: 'SUBMITTED',
      },
    });
    const id = createRes.body.data.id;

    // Cannot jump directly from SUBMITTED -> RECEIVED
    const invalidJump = await api(`/subsidies/${id}/status`, {
      method: 'PATCH',
      token: tokens.OWNER,
      body: { status: 'RECEIVED', receivedAmount: 250000 },
    });
    assert.equal(invalidJump.status, 409);

    // MANAGER cannot approve, reject, or mark received (OWNER only)
    const mgrApprove = await api(`/subsidies/${id}/status`, {
      method: 'PATCH',
      token: tokens.MANAGER,
      body: { status: 'APPROVED', approvedAmount: 250000 },
    });
    assert.equal(mgrApprove.status, 403);

    // SUBMITTED -> APPROVED with distinct approvedAmount (250,000 < 300,000 applied)
    const approveRes = await api(`/subsidies/${id}/status`, {
      method: 'PATCH',
      token: tokens.OWNER,
      body: { status: 'APPROVED', approvedAmount: 250000 },
    });
    assert.equal(approveRes.status, 200);
    assert.equal(Number(approveRes.body.data.approvedAmount), 250000);
    assert.equal(Number(approveRes.body.data.receivedAmount), 0);
    assert.equal(Number(approveRes.body.data.pendingAmount), 250000);

    // Cannot receive more than approvedAmount
    const overReceive = await api(`/subsidies/${id}/status`, {
      method: 'PATCH',
      token: tokens.OWNER,
      body: { status: 'RECEIVED', receivedAmount: 280000 },
    });
    assert.equal(overReceive.status, 409);

    // APPROVED -> RECEIVED
    const receiveRes = await api(`/subsidies/${id}/status`, {
      method: 'PATCH',
      token: tokens.OWNER,
      body: { status: 'RECEIVED', receivedAmount: 250000 },
    });
    assert.equal(receiveRes.status, 200);
    assert.equal(receiveRes.body.data.status, 'RECEIVED');
    assert.equal(Number(receiveRes.body.data.receivedAmount), 250000);
    assert.equal(Number(receiveRes.body.data.pendingAmount), 0);
  });

  it('validates supporting documents and enforces RBAC', async () => {
    const listRes = await api('/subsidies?machineryId=b6-test-mach-001', {
      token: tokens.MANAGER,
    });
    const id = listRes.body.data[0].id;

    // Reject unsafe file type
    const badDoc = await api(`/subsidies/${id}/documents`, {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        name: 'script.exe',
        fileType: 'application/x-msdownload',
        sizeBytes: 1024,
        referenceUrl: 'uploads/script.exe',
      },
    });
    assert.equal(badDoc.status, 400);

    // Accept valid PDF upload and serve via authenticated GET endpoint
    const samplePdfBase64 = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF').toString('base64');
    const goodDoc = await api(`/subsidies/${id}/documents`, {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        name: 'Machinery Purchase Invoice.pdf',
        fileType: 'application/pdf',
        sizeBytes: 56,
        contentBase64: `data:application/pdf;base64,${samplePdfBase64}`,
      },
    });
    assert.equal(goodDoc.status, 201);
    assert.equal(goodDoc.body.data.documents.length, 1);

    const docId = goodDoc.body.data.documents[0].id;
    const downloadRes = await fetch(`${baseUrl}/subsidies/${id}/documents/${docId}`, {
      headers: { Authorization: `Bearer ${tokens.MANAGER}` },
    });
    assert.equal(downloadRes.status, 200);
    assert.equal(downloadRes.headers.get('content-type'), 'application/pdf');

    // FARMER and OPERATOR blocked
    const farmerRes = await api('/subsidies', { token: tokens.FARMER });
    assert.equal(farmerRes.status, 403);

    const opRes = await api('/subsidies', { token: tokens.OPERATOR });
    assert.equal(opRes.status, 403);
  });
});
