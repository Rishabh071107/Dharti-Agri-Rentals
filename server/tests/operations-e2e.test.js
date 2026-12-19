import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';
import { env } from '../src/config/env.js';
import { EVIDENCE_UPLOAD_DIR } from '../src/middleware/upload.middleware.js';

let server;
let baseUrl;

const testEmails = [
  'e2e.manager@dhartiagri.local',
  'e2e.operator@dhartiagri.local',
  'e2e.farmer@dhartiagri.local',
];
const testCatName = 'E2E Test Combine';
const testMachineCode = 'MCH-E2E-001';

let managerToken;
let opToken;
let farmerToken;
let operatorId;
let uploadedFileName;

async function api(urlPath, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, body: json };
}

describe('Phase A8 — Complete Operations End-to-End Workflow', () => {
  before(async () => {
    await prisma.jobEvidence.deleteMany({
      where: { job: { farmer: { user: { email: { in: testEmails } } } } },
    });
    await prisma.job.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.scheduleAllocation.deleteMany({
      where: { booking: { farmer: { user: { email: { in: testEmails } } } } },
    });
    await prisma.booking.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.machinery.deleteMany({ where: { machineCode: testMachineCode } });
    await prisma.machineryCategory.deleteMany({ where: { name: testCatName } });
    await prisma.user.deleteMany({ where: { email: { in: testEmails } } });

    const passwordHash = await bcrypt.hash('Password123!', 10);

    const manager = await prisma.user.create({
      data: {
        name: 'E2E Manager',
        email: 'e2e.manager@dhartiagri.local',
        passwordHash,
        role: 'MANAGER',
        isActive: true,
      },
    });
    managerToken = jwt.sign({ sub: manager.id, role: 'MANAGER' }, env.jwtSecret, {
      expiresIn: '1h',
    });

    const opUser = await prisma.user.create({
      data: {
        name: 'E2E Operator',
        email: 'e2e.operator@dhartiagri.local',
        passwordHash,
        role: 'OPERATOR',
        isActive: true,
      },
    });
    const opProfile = await prisma.operatorProfile.create({
      data: {
        userId: opUser.id,
        employeeCode: 'OP-E2E-01',
        hourlyWage: 300,
        isAvailable: true,
      },
    });
    operatorId = opProfile.id;
    opToken = jwt.sign({ sub: opUser.id, role: 'OPERATOR' }, env.jwtSecret, {
      expiresIn: '1h',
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
    if (uploadedFileName) {
      const target = path.join(EVIDENCE_UPLOAD_DIR, uploadedFileName);
      if (fs.existsSync(target)) fs.unlinkSync(target);
    }
    await prisma.jobEvidence.deleteMany({
      where: { job: { farmer: { user: { email: { in: testEmails } } } } },
    });
    await prisma.job.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.scheduleAllocation.deleteMany({
      where: { booking: { farmer: { user: { email: { in: testEmails } } } } },
    });
    await prisma.booking.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.machinery.deleteMany({ where: { machineCode: testMachineCode } });
    await prisma.machineryCategory.deleteMany({ where: { name: testCatName } });
    await prisma.user.deleteMany({ where: { email: { in: testEmails } } });
    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('executes complete Farmer -> Field -> Machinery -> Booking -> Scheduling -> Job -> Execution -> Verification lifecycle', async () => {
    // 1. Manager registers farmer
    const farmerRes = await api('/farmers', {
      method: 'POST',
      token: managerToken,
      body: {
        name: 'E2E Farmer',
        email: 'e2e.farmer@dhartiagri.local',
        phone: '9800099000',
        password: 'Password123!',
        address: 'Plot 99',
        village: 'E2EVillage',
        district: 'Indore',
        state: 'Madhya Pradesh',
      },
    });
    assert.equal(farmerRes.status, 201);
    const farmerId = farmerRes.body.data.farmer.id;

    // Farmer logs in
    const loginRes = await api('/auth/login', {
      method: 'POST',
      body: { email: 'e2e.farmer@dhartiagri.local', password: 'Password123!' },
    });
    assert.equal(loginRes.status, 200);
    farmerToken = loginRes.body.data.token;

    // 2. Manager registers farmer's field (8.0 ACRE)
    const fieldRes = await api('/fields', {
      method: 'POST',
      token: managerToken,
      body: {
        farmerId,
        fieldName: 'E2E Main Field',
        area: 8.0,
        areaUnit: 'ACRE',
        village: 'E2EVillage',
        locationDescription: 'Near highway gate',
      },
    });
    assert.equal(fieldRes.status, 201);
    const fieldId = fieldRes.body.data.field.id;

    // 3. Manager creates category and machinery
    const catRes = await api('/machinery/categories', {
      method: 'POST',
      token: managerToken,
      body: { name: testCatName },
    });
    assert.equal(catRes.status, 201);
    const categoryId = catRes.body.data.category.id;

    const machRes = await api('/machinery', {
      method: 'POST',
      token: managerToken,
      body: {
        categoryId,
        machineCode: testMachineCode,
        name: 'E2E Harvester',
        hourlyRate: 2000,
        acreageRate: 2500,
        status: 'AVAILABLE',
      },
    });
    assert.equal(machRes.status, 201);
    const machineryId = machRes.body.data.machinery.id;

    // 4. Farmer submits booking (requestedArea: 5.0 ACRE)
    const bkgRes = await api('/bookings', {
      method: 'POST',
      token: farmerToken,
      body: {
        fieldId,
        machineryCategoryId: categoryId,
        requestedArea: 5.0,
        areaUnit: 'ACRE',
        preferredDate: '2026-12-31',
        locationDescription: 'Near highway gate',
      },
    });
    assert.equal(bkgRes.status, 201);
    const bookingId = bkgRes.body.data.booking.id;

    // 5. Manager approves booking
    const appRes = await api(`/bookings/${bookingId}/approve`, {
      method: 'POST',
      token: managerToken,
    });
    assert.equal(appRes.status, 200);

    // 6. Scheduling engine recommends machinery & operator
    const startIso = new Date(2026, 11, 31, 9, 0).toISOString();
    const endIso = new Date(2026, 11, 31, 13, 0).toISOString();
    const tzOffset = new Date(2026, 11, 31, 9, 0).getTimezoneOffset();

    const recRes = await api(
      `/scheduling/recommendations?bookingId=${bookingId}&scheduledStart=${encodeURIComponent(
        startIso
      )}&scheduledEnd=${encodeURIComponent(endIso)}&tzOffsetMinutes=${tzOffset}`,
      { token: managerToken }
    );
    assert.equal(recRes.status, 200);
    assert.ok(recRes.body.data.availableMachinery.some((m) => m.id === machineryId));
    assert.ok(recRes.body.data.availableOperators.some((o) => o.id === operatorId));

    // 7. Manager approves allocation
    const allocRes = await api('/scheduling/allocate', {
      method: 'POST',
      token: managerToken,
      body: {
        bookingId,
        machineryId,
        operatorId,
        scheduledStart: startIso,
        scheduledEnd: endIso,
        tzOffsetMinutes: tzOffset,
      },
    });
    assert.equal(allocRes.status, 201);

    // 8. Manager creates job
    const jobRes = await api('/jobs', {
      method: 'POST',
      token: managerToken,
      body: { bookingId, managerNotes: 'E2E priority job' },
    });
    assert.equal(jobRes.status, 201);
    const jobId = jobRes.body.data.job.id;

    // 9. Operator sees assigned job
    const opJobs = await api('/jobs', { token: opToken });
    assert.equal(opJobs.status, 200);
    assert.ok(opJobs.body.data.some((j) => j.id === jobId));

    // 10. Operator starts job
    const startRes = await api(`/jobs/${jobId}/start`, {
      method: 'POST',
      token: opToken,
      body: { initialMeterReading: 500 },
    });
    assert.equal(startRes.status, 200);

    // 11. Operator uploads photo evidence
    const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    const evForm = new FormData();
    evForm.append('evidenceType', 'COMPLETION');
    evForm.append('file', new Blob([pngBytes], { type: 'image/png' }), 'e2e.png');
    const evRes = await fetch(`${baseUrl}/jobs/${jobId}/evidence`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${opToken}` },
      body: evForm,
    });
    const evJson = await evRes.json();
    assert.equal(evRes.status, 201);
    uploadedFileName = evJson.data.evidence.fileName;

    // 12. Operator records completedArea (4.5 ACRE) and working hours (3.5)
    const compRes = await api(`/jobs/${jobId}/complete`, {
      method: 'POST',
      token: opToken,
      body: {
        finalMeterReading: 503.5,
        completedArea: 4.5,
        actualWorkingHours: 3.5,
      },
    });
    assert.equal(compRes.status, 200);

    // 13. Manager verifies completion
    const verRes = await api(`/jobs/${jobId}/verify`, {
      method: 'POST',
      token: managerToken,
      body: { decision: 'VERIFIED', verificationRemarks: 'E2E verified' },
    });
    assert.equal(verRes.status, 200);
    assert.equal(verRes.body.data.job.status, 'VERIFIED');
    assert.equal(verRes.body.data.job.booking.status, 'COMPLETED');

    // Registered field area MUST remain 8.0 ACRE
    const dbField = await prisma.farmerField.findUnique({ where: { id: fieldId } });
    assert.equal(Number(dbField.area), 8.0);

    // Live overview endpoints reflect real DB records
    const mgrOverview = await api('/operations/overview', { token: managerToken });
    assert.equal(mgrOverview.status, 200);
    assert.ok(mgrOverview.body.data.counts.verifiedJobs >= 1);

    const farmerOverview = await api('/operations/overview', { token: farmerToken });
    assert.equal(farmerOverview.status, 200);
    assert.equal(farmerOverview.body.data.counts.verifiedJobs, 1);
  });
});
