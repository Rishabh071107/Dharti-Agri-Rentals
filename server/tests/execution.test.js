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
  'a7.manager@dhartiagri.local',
  'a7.farmer@dhartiagri.local',
  'a7.op1@dhartiagri.local',
  'a7.op2@dhartiagri.local',
];
const testCatName = 'A7 Test Tractor';
const testCode = 'MCH-A7-001';

let managerToken;
let op1Token;
let op2Token;
let farmerToken;
let fieldId;
let jobId;
let uploadedFileName;

async function api(pathUrl, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${pathUrl}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, body: json };
}

describe('Phase A7 — Operator Dashboard & Job Execution', () => {
  before(async () => {
    await prisma.jobEvidence.deleteMany({
      where: { job: { farmer: { user: { email: { in: testEmails } } } } },
    });
    await prisma.job.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.booking.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.machinery.deleteMany({ where: { machineCode: testCode } });
    await prisma.machineryCategory.deleteMany({ where: { name: testCatName } });
    await prisma.user.deleteMany({ where: { email: { in: testEmails } } });

    const passwordHash = await bcrypt.hash('Password123!', 10);

    const manager = await prisma.user.create({
      data: { name: 'A7 Manager', email: 'a7.manager@dhartiagri.local', passwordHash, role: 'MANAGER', isActive: true },
    });
    managerToken = jwt.sign({ sub: manager.id, role: 'MANAGER' }, env.jwtSecret, { expiresIn: '1h' });

    const fUser = await prisma.user.create({
      data: { name: 'A7 Farmer', email: 'a7.farmer@dhartiagri.local', passwordHash, role: 'FARMER', isActive: true },
    });
    const farmer = await prisma.farmerProfile.create({
      data: { userId: fUser.id, farmerCode: 'FRM-A7-01', address: 'Plot 1', village: 'Kharifpur', district: 'Indore', state: 'MP' },
    });
    farmerToken = jwt.sign({ sub: fUser.id, role: 'FARMER' }, env.jwtSecret, { expiresIn: '1h' });

    const field = await prisma.farmerField.create({
      data: {
        farmerId: farmer.id,
        fieldName: 'A7 Official Field',
        area: 6.0,
        areaUnit: 'ACRE',
        village: 'Kharifpur',
        locationDescription: 'Canal Side',
      },
    });
    fieldId = field.id;

    const op1User = await prisma.user.create({
      data: { name: 'A7 Op 1', email: 'a7.op1@dhartiagri.local', passwordHash, role: 'OPERATOR', isActive: true },
    });
    const op1 = await prisma.operatorProfile.create({
      data: { userId: op1User.id, employeeCode: 'OP-A7-01', hourlyWage: 250, isAvailable: true },
    });
    op1Token = jwt.sign({ sub: op1User.id, role: 'OPERATOR' }, env.jwtSecret, { expiresIn: '1h' });

    const op2User = await prisma.user.create({
      data: { name: 'A7 Op 2', email: 'a7.op2@dhartiagri.local', passwordHash, role: 'OPERATOR', isActive: true },
    });
    await prisma.operatorProfile.create({
      data: { userId: op2User.id, employeeCode: 'OP-A7-02', hourlyWage: 250, isAvailable: true },
    });
    op2Token = jwt.sign({ sub: op2User.id, role: 'OPERATOR' }, env.jwtSecret, { expiresIn: '1h' });

    const cat = await prisma.machineryCategory.create({ data: { name: testCatName } });
    const machine = await prisma.machinery.create({
      data: { categoryId: cat.id, machineCode: testCode, name: 'A7 Tractor', hourlyRate: 700, status: 'AVAILABLE' },
    });

    const booking = await prisma.booking.create({
      data: {
        bookingNumber: 'BKG-A7-001',
        farmerId: farmer.id,
        fieldId,
        machineryCategoryId: cat.id,
        requestedArea: 5.0,
        areaUnit: 'ACRE',
        preferredDate: new Date('2026-12-30T00:00:00'),
        locationDescription: 'Canal Side',
        status: 'SCHEDULED',
      },
    });

    const job = await prisma.job.create({
      data: {
        jobNumber: 'JOB-A7-001',
        bookingId: booking.id,
        farmerId: farmer.id,
        fieldId,
        machineryId: machine.id,
        operatorId: op1.id,
        scheduledStart: new Date(2026, 11, 30, 9, 0),
        scheduledEnd: new Date(2026, 11, 30, 12, 0),
        requestedArea: 5.0,
        areaUnit: 'ACRE',
        status: 'ASSIGNED',
      },
    });
    jobId = job.id;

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
    await prisma.booking.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.machinery.deleteMany({ where: { machineCode: testCode } });
    await prisma.machineryCategory.deleteMany({ where: { name: testCatName } });
    await prisma.user.deleteMany({ where: { email: { in: testEmails } } });
    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('allows assigned operator to start job and rejects unassigned operator', async () => {
    const unauth = await api(`/jobs/${jobId}/start`, {
      method: 'POST',
      token: op2Token,
      body: { initialMeterReading: 100 },
    });
    assert.equal(unauth.status, 403);

    const started = await api(`/jobs/${jobId}/start`, {
      method: 'POST',
      token: op1Token,
      body: { initialMeterReading: 120.5, operatorNotes: 'Started on time' },
    });
    assert.equal(started.status, 200);
    assert.equal(started.body.data.job.status, 'IN_PROGRESS');
  });

  it('uploads and serves job evidence with access control and file validation', async () => {
    const badForm = new FormData();
    badForm.append('file', new Blob(['not an image'], { type: 'text/plain' }), 'bad.txt');
    const badRes = await fetch(`${baseUrl}/jobs/${jobId}/evidence`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${op1Token}` },
      body: badForm,
    });
    assert.equal(badRes.status, 400);

    const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    const okForm = new FormData();
    okForm.append('evidenceType', 'COMPLETION');
    okForm.append('notes', 'Field tilled');
    okForm.append('file', new Blob([pngBytes], { type: 'image/png' }), 'proof.png');

    const okRes = await fetch(`${baseUrl}/jobs/${jobId}/evidence`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${op1Token}` },
      body: okForm,
    });
    const okJson = await okRes.json();
    assert.equal(okRes.status, 201);
    uploadedFileName = okJson.data.evidence.fileName;

    const evId = okJson.data.evidence.id;
    const forbiddenFile = await fetch(`${baseUrl}/jobs/${jobId}/evidence/${evId}/file`, {
      headers: { Authorization: `Bearer ${op2Token}` },
    });
    assert.equal(forbiddenFile.status, 403);

    const farmerFile = await fetch(`${baseUrl}/jobs/${jobId}/evidence/${evId}/file`, {
      headers: { Authorization: `Bearer ${farmerToken}` },
    });
    assert.equal(farmerFile.status, 200);
  });

  it('submits completion without overwriting registered field area and allows manager verification', async () => {
    const badMeter = await api(`/jobs/${jobId}/complete`, {
      method: 'POST',
      token: op1Token,
      body: {
        finalMeterReading: 100,
        completedArea: 4.5,
        actualWorkingHours: 3.0,
      },
    });
    assert.equal(badMeter.status, 400);

    const completed = await api(`/jobs/${jobId}/complete`, {
      method: 'POST',
      token: op1Token,
      body: {
        finalMeterReading: 124.0,
        completedArea: 4.5,
        actualWorkingHours: 3.5,
        operatorNotes: 'Completed 4.5 acres cleanly',
      },
    });
    assert.equal(completed.status, 200);
    assert.equal(completed.body.data.job.status, 'SUBMITTED');

    // Registered field area MUST remain 6.0
    const dbField = await prisma.farmerField.findUnique({ where: { id: fieldId } });
    assert.equal(Number(dbField.area), 6.0);

    // Operator cannot verify
    assert.equal(
      (
        await api(`/jobs/${jobId}/verify`, {
          method: 'POST',
          token: op1Token,
          body: { decision: 'VERIFIED' },
        })
      ).status,
      403
    );

    const verified = await api(`/jobs/${jobId}/verify`, {
      method: 'POST',
      token: managerToken,
      body: { decision: 'VERIFIED', verificationRemarks: 'Verified with photo evidence' },
    });
    assert.equal(verified.status, 200);
    assert.equal(verified.body.data.job.status, 'VERIFIED');
  });
});
