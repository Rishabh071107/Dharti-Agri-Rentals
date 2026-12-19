import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';
import { env } from '../src/config/env.js';

let server;
let baseUrl;

const testEmails = [
  'a6.manager@dhartiagri.local',
  'a6.farmer@dhartiagri.local',
  'a6.op1@dhartiagri.local',
  'a6.op2@dhartiagri.local',
];
const testCatName = 'A6 Test Seed Drill';
const testCodes = ['MCH-A6-001', 'MCH-A6-002'];

let managerToken;
let op1Token;
let op2Token;
let farmerToken;
let op1Id;
let op2Id;
let machine1Id;
let machine2Id;
let scheduledBookingId;
let approvedBookingId;
let pendingBookingId;
let createdJobId;

async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, body: json };
}

describe('Phase A6 — Job Creation & Assignment', () => {
  before(async () => {
    await prisma.job.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.scheduleAllocation.deleteMany({
      where: { booking: { farmer: { user: { email: { in: testEmails } } } } },
    });
    await prisma.booking.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.machinery.deleteMany({ where: { machineCode: { in: testCodes } } });
    await prisma.machineryCategory.deleteMany({ where: { name: testCatName } });
    await prisma.user.deleteMany({ where: { email: { in: testEmails } } });

    const passwordHash = await bcrypt.hash('Password123!', 10);

    const manager = await prisma.user.create({
      data: { name: 'A6 Manager', email: 'a6.manager@dhartiagri.local', passwordHash, role: 'MANAGER', isActive: true },
    });
    managerToken = jwt.sign({ sub: manager.id, role: 'MANAGER' }, env.jwtSecret, { expiresIn: '1h' });

    const fUser = await prisma.user.create({
      data: { name: 'A6 Farmer', email: 'a6.farmer@dhartiagri.local', passwordHash, role: 'FARMER', isActive: true },
    });
    const farmer = await prisma.farmerProfile.create({
      data: { userId: fUser.id, farmerCode: 'FRM-A6-01', address: 'Plot 1', village: 'Kharifpur', district: 'Indore', state: 'MP' },
    });
    farmerToken = jwt.sign({ sub: fUser.id, role: 'FARMER' }, env.jwtSecret, { expiresIn: '1h' });

    const op1User = await prisma.user.create({
      data: { name: 'A6 Op 1', email: 'a6.op1@dhartiagri.local', passwordHash, role: 'OPERATOR', isActive: true },
    });
    const op1 = await prisma.operatorProfile.create({
      data: { userId: op1User.id, employeeCode: 'OP-A6-01', hourlyWage: 250, isAvailable: true },
    });
    op1Id = op1.id;
    op1Token = jwt.sign({ sub: op1User.id, role: 'OPERATOR' }, env.jwtSecret, { expiresIn: '1h' });

    const op2User = await prisma.user.create({
      data: { name: 'A6 Op 2', email: 'a6.op2@dhartiagri.local', passwordHash, role: 'OPERATOR', isActive: true },
    });
    const op2 = await prisma.operatorProfile.create({
      data: { userId: op2User.id, employeeCode: 'OP-A6-02', hourlyWage: 250, isAvailable: true },
    });
    op2Id = op2.id;
    op2Token = jwt.sign({ sub: op2User.id, role: 'OPERATOR' }, env.jwtSecret, { expiresIn: '1h' });

    const cat = await prisma.machineryCategory.create({ data: { name: testCatName } });
    const m1 = await prisma.machinery.create({
      data: { categoryId: cat.id, machineCode: 'MCH-A6-001', name: 'A6 Drill 1', hourlyRate: 500, status: 'AVAILABLE' },
    });
    machine1Id = m1.id;
    const m2 = await prisma.machinery.create({
      data: { categoryId: cat.id, machineCode: 'MCH-A6-002', name: 'A6 Drill 2', hourlyRate: 500, status: 'AVAILABLE' },
    });
    machine2Id = m2.id;

    const bSched = await prisma.booking.create({
      data: {
        bookingNumber: 'BKG-A6-SCHED',
        farmerId: farmer.id,
        machineryCategoryId: cat.id,
        requestedArea: 4,
        areaUnit: 'ACRE',
        preferredDate: new Date('2026-12-29T00:00:00'),
        locationDescription: 'North Plot',
        status: 'SCHEDULED',
      },
    });
    scheduledBookingId = bSched.id;

    await prisma.scheduleAllocation.create({
      data: {
        bookingId: bSched.id,
        machineryId: machine1Id,
        operatorId: op1Id,
        scheduledStart: new Date(2026, 11, 29, 9, 0),
        scheduledEnd: new Date(2026, 11, 29, 12, 0),
        approvedById: manager.id,
      },
    });

    const bApp = await prisma.booking.create({
      data: {
        bookingNumber: 'BKG-A6-APP',
        farmerId: farmer.id,
        machineryCategoryId: cat.id,
        requestedArea: 3,
        areaUnit: 'ACRE',
        preferredDate: new Date('2026-12-29T00:00:00'),
        locationDescription: 'South Plot',
        status: 'APPROVED',
      },
    });
    approvedBookingId = bApp.id;

    const bPend = await prisma.booking.create({
      data: {
        bookingNumber: 'BKG-A6-PEND',
        farmerId: farmer.id,
        machineryCategoryId: cat.id,
        requestedArea: 2,
        areaUnit: 'ACRE',
        preferredDate: new Date('2026-12-29T00:00:00'),
        locationDescription: 'Pending Plot',
        status: 'PENDING',
      },
    });
    pendingBookingId = bPend.id;

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api/v1`;
        resolve();
      });
    });
  });

  after(async () => {
    await prisma.job.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.scheduleAllocation.deleteMany({
      where: { booking: { farmer: { user: { email: { in: testEmails } } } } },
    });
    await prisma.booking.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.machinery.deleteMany({ where: { machineCode: { in: testCodes } } });
    await prisma.machineryCategory.deleteMany({ where: { name: testCatName } });
    await prisma.user.deleteMany({ where: { email: { in: testEmails } } });
    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('converts scheduled booking to job, prevents duplicates, and rejects pending bookings', async () => {
    const pendRes = await api('/jobs', {
      method: 'POST',
      token: managerToken,
      body: {
        bookingId: pendingBookingId,
        machineryId: machine1Id,
        operatorId: op1Id,
        scheduledStart: new Date(2026, 11, 29, 14, 0).toISOString(),
        scheduledEnd: new Date(2026, 11, 29, 16, 0).toISOString(),
      },
    });
    assert.equal(pendRes.status, 409);

    const created = await api('/jobs', {
      method: 'POST',
      token: managerToken,
      body: { bookingId: scheduledBookingId, managerNotes: 'Check seed depth' },
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.job.status, 'ASSIGNED');
    assert.ok(created.body.data.job.jobNumber.startsWith('JOB-'));
    createdJobId = created.body.data.job.id;

    const dup = await api('/jobs', {
      method: 'POST',
      token: managerToken,
      body: { bookingId: scheduledBookingId },
    });
    assert.equal(dup.status, 409);
  });

  it('prevents overlapping job assignments and supports reassignment', async () => {
    const overlap = await api('/jobs', {
      method: 'POST',
      token: managerToken,
      body: {
        bookingId: approvedBookingId,
        machineryId: machine1Id,
        operatorId: op2Id,
        scheduledStart: new Date(2026, 11, 29, 10, 0).toISOString(),
        scheduledEnd: new Date(2026, 11, 29, 11, 30).toISOString(),
      },
    });
    assert.equal(overlap.status, 409);

    const reassign = await api(`/jobs/${createdJobId}/assignment`, {
      method: 'PATCH',
      token: managerToken,
      body: { machineryId: machine2Id, managerNotes: 'Switched to Drill 2' },
    });
    assert.equal(reassign.status, 200);
    assert.equal(reassign.body.data.job.machineryId, machine2Id);
  });

  it('enforces operator, farmer, and manager RBAC on jobs', async () => {
    assert.equal(
      (await api('/jobs', { method: 'POST', token: op1Token, body: { bookingId: approvedBookingId } })).status,
      403
    );

    const op1List = await api('/jobs', { token: op1Token });
    assert.equal(op1List.status, 200);
    assert.equal(op1List.body.data.length, 1);

    const op2List = await api('/jobs', { token: op2Token });
    assert.equal(op2List.status, 200);
    assert.equal(op2List.body.data.length, 0);

    const op2Forbidden = await api(`/jobs/${createdJobId}`, { token: op2Token });
    assert.equal(op2Forbidden.status, 403);

    const farmerList = await api('/jobs', { token: farmerToken });
    assert.equal(farmerList.status, 200);
    assert.equal(farmerList.body.data.length, 1);
  });
});
