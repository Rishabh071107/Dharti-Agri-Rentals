import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';
import { env } from '../src/config/env.js';
import {
  intervalsOverlap,
  isWithinOperatorShift,
} from '../src/modules/scheduling/scheduling.service.js';

let server;
let baseUrl;

const testEmails = [
  'a5.manager@dhartiagri.local',
  'a5.farmer@dhartiagri.local',
  'a5.op1@dhartiagri.local',
  'a5.op2@dhartiagri.local',
];
const testCatName = 'A5 Test Tractor';
const testCodes = ['MCH-A5-001', 'MCH-A5-002', 'MCH-A5-MAINT'];

let managerToken;
let farmerToken;
let categoryId;
let machine1Id;
let machine2Id;
let maintMachineId;
let op1Id;
let op2Id;
let approvedBooking1Id;
let approvedBooking2Id;
let pendingBookingId;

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

describe('Phase A5 — Intelligent Scheduling & Allocation', () => {
  before(async () => {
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
      data: {
        name: 'A5 Manager',
        email: 'a5.manager@dhartiagri.local',
        passwordHash,
        role: 'MANAGER',
        isActive: true,
      },
    });
    managerToken = jwt.sign({ sub: manager.id, role: 'MANAGER' }, env.jwtSecret, {
      expiresIn: '1h',
    });

    const fUser = await prisma.user.create({
      data: {
        name: 'A5 Farmer',
        email: 'a5.farmer@dhartiagri.local',
        passwordHash,
        role: 'FARMER',
        isActive: true,
      },
    });
    const farmer = await prisma.farmerProfile.create({
      data: {
        userId: fUser.id,
        farmerCode: 'FRM-A5-01',
        address: 'Plot 1',
        village: 'Kharifpur',
        district: 'Indore',
        state: 'Madhya Pradesh',
      },
    });
    farmerToken = jwt.sign({ sub: fUser.id, role: 'FARMER' }, env.jwtSecret, {
      expiresIn: '1h',
    });

    const op1User = await prisma.user.create({
      data: {
        name: 'A5 Operator 1',
        email: 'a5.op1@dhartiagri.local',
        passwordHash,
        role: 'OPERATOR',
        isActive: true,
      },
    });
    const op1 = await prisma.operatorProfile.create({
      data: { userId: op1User.id, employeeCode: 'OP-A5-01', hourlyWage: 250, isAvailable: true },
    });
    op1Id = op1.id;

    const op2User = await prisma.user.create({
      data: {
        name: 'A5 Operator 2',
        email: 'a5.op2@dhartiagri.local',
        passwordHash,
        role: 'OPERATOR',
        isActive: true,
      },
    });
    const op2 = await prisma.operatorProfile.create({
      data: { userId: op2User.id, employeeCode: 'OP-A5-02', hourlyWage: 260, isAvailable: true },
    });
    op2Id = op2.id;

    const cat = await prisma.machineryCategory.create({
      data: { name: testCatName, description: 'A5 test' },
    });
    categoryId = cat.id;

    const m1 = await prisma.machinery.create({
      data: {
        categoryId,
        machineCode: 'MCH-A5-001',
        name: 'A5 Tractor 1',
        hourlyRate: 700,
        status: 'AVAILABLE',
      },
    });
    machine1Id = m1.id;

    const m2 = await prisma.machinery.create({
      data: {
        categoryId,
        machineCode: 'MCH-A5-002',
        name: 'A5 Tractor 2',
        hourlyRate: 750,
        status: 'AVAILABLE',
      },
    });
    machine2Id = m2.id;

    const mMaint = await prisma.machinery.create({
      data: {
        categoryId,
        machineCode: 'MCH-A5-MAINT',
        name: 'A5 Maint Tractor',
        hourlyRate: 700,
        status: 'MAINTENANCE',
      },
    });
    maintMachineId = mMaint.id;

    const b1 = await prisma.booking.create({
      data: {
        bookingNumber: 'BKG-A5-001',
        farmerId: farmer.id,
        machineryCategoryId: categoryId,
        requestedArea: 4,
        areaUnit: 'ACRE',
        preferredDate: new Date('2026-12-28T00:00:00'),
        locationDescription: 'North Field',
        status: 'APPROVED',
      },
    });
    approvedBooking1Id = b1.id;

    const b2 = await prisma.booking.create({
      data: {
        bookingNumber: 'BKG-A5-002',
        farmerId: farmer.id,
        machineryCategoryId: categoryId,
        requestedArea: 3,
        areaUnit: 'ACRE',
        preferredDate: new Date('2026-12-28T00:00:00'),
        locationDescription: 'South Field',
        status: 'APPROVED',
      },
    });
    approvedBooking2Id = b2.id;

    const bPending = await prisma.booking.create({
      data: {
        bookingNumber: 'BKG-A5-003',
        farmerId: farmer.id,
        machineryCategoryId: categoryId,
        requestedArea: 2,
        areaUnit: 'ACRE',
        preferredDate: new Date('2026-12-28T00:00:00'),
        locationDescription: 'Pending Field',
        status: 'PENDING',
      },
    });
    pendingBookingId = bPending.id;

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api/v1`;
        resolve();
      });
    });
  });

  after(async () => {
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

  it('validates overlap condition and operator shift window', () => {
    const s1 = new Date(2026, 11, 28, 9, 0);
    const e1 = new Date(2026, 11, 28, 12, 0);
    const s2 = new Date(2026, 11, 28, 11, 0);
    const e2 = new Date(2026, 11, 28, 14, 0);
    const s3 = new Date(2026, 11, 28, 12, 0);
    const e3 = new Date(2026, 11, 28, 15, 0);

    assert.equal(intervalsOverlap(s1, e1, s2, e2), true);
    assert.equal(intervalsOverlap(s1, e1, s3, e3), false);

    assert.equal(isWithinOperatorShift(s1, e1), true);
    assert.equal(
      isWithinOperatorShift(new Date(2026, 11, 28, 21, 0), new Date(2026, 11, 28, 23, 0)),
      false
    );
  });

  it('validates shift boundary regression cases and timezone consistency', async () => {
    // 21-12-2026 in IST (+05:30 -> tzOffsetMinutes = -330)
    const istOffset = -330;
    const mkIstUtc = (day, hh, mm) =>
      new Date(Date.UTC(2026, 11, day, hh, mm, 0, 0) + istOffset * 60 * 1000);

    // 15:05 - 16:28 -> Valid
    assert.equal(
      isWithinOperatorShift(mkIstUtc(21, 15, 5), mkIstUtc(21, 16, 28), {
        tzOffsetMinutes: istOffset,
      }),
      true
    );
    // 06:00 - 08:00 -> Valid (exact start boundary)
    assert.equal(
      isWithinOperatorShift(mkIstUtc(21, 6, 0), mkIstUtc(21, 8, 0), {
        tzOffsetMinutes: istOffset,
      }),
      true
    );
    // 18:00 - 20:00 -> Valid (exact end boundary)
    assert.equal(
      isWithinOperatorShift(mkIstUtc(21, 18, 0), mkIstUtc(21, 20, 0), {
        tzOffsetMinutes: istOffset,
      }),
      true
    );
    // 05:30 - 07:00 -> Outside shift
    assert.equal(
      isWithinOperatorShift(mkIstUtc(21, 5, 30), mkIstUtc(21, 7, 0), {
        tzOffsetMinutes: istOffset,
      }),
      false
    );
    // 19:00 - 20:30 -> Outside shift
    assert.equal(
      isWithinOperatorShift(mkIstUtc(21, 19, 0), mkIstUtc(21, 20, 30), {
        tzOffsetMinutes: istOffset,
      }),
      false
    );
    // Crossing midnight -> Outside shift
    assert.equal(
      isWithinOperatorShift(mkIstUtc(21, 19, 0), mkIstUtc(22, 1, 0), {
        tzOffsetMinutes: istOffset,
      }),
      false
    );
    // Operator-specific shift config (07:00 - 19:00)
    assert.equal(
      isWithinOperatorShift(mkIstUtc(21, 6, 30), mkIstUtc(21, 8, 0), {
        shiftStartHour: 7,
        shiftEndHour: 19,
        tzOffsetMinutes: istOffset,
      }),
      false
    );

    // End-to-end API check for 21-12-2026 15:05 - 16:28 IST
    const recOk = await api(
      `/scheduling/recommendations?bookingId=${approvedBooking1Id}&scheduledStart=${encodeURIComponent(
        mkIstUtc(21, 15, 5).toISOString()
      )}&scheduledEnd=${encodeURIComponent(
        mkIstUtc(21, 16, 28).toISOString()
      )}&tzOffsetMinutes=${istOffset}`,
      { token: managerToken }
    );
    assert.equal(recOk.status, 200);
    assert.equal(
      recOk.body.data.conflictWarnings.some((w) => w.includes('outside standard operator shift')),
      false
    );

    // End-to-end API check for 19:00 - 20:30 IST -> triggers outside-shift warning
    const recOut = await api(
      `/scheduling/recommendations?bookingId=${approvedBooking1Id}&scheduledStart=${encodeURIComponent(
        mkIstUtc(21, 19, 0).toISOString()
      )}&scheduledEnd=${encodeURIComponent(
        mkIstUtc(21, 20, 30).toISOString()
      )}&tzOffsetMinutes=${istOffset}`,
      { token: managerToken }
    );
    assert.equal(recOut.status, 200);
    assert.equal(
      recOut.body.data.conflictWarnings.some((w) => w.includes('outside standard operator shift')),
      true
    );
  });

  it('generates recommendations without auto-allocating and excludes maintenance machinery', async () => {
    const pendingRec = await api(`/scheduling/recommendations?bookingId=${pendingBookingId}`, {
      token: managerToken,
    });
    assert.equal(pendingRec.status, 409);

    const rec = await api(`/scheduling/recommendations?bookingId=${approvedBooking1Id}`, {
      token: managerToken,
    });
    assert.equal(rec.status, 200);
    const machineIds = rec.body.data.availableMachinery.map((m) => m.id);
    assert.ok(machineIds.includes(machine1Id));
    assert.ok(!machineIds.includes(maintMachineId));

    const b1Check = await prisma.booking.findUnique({ where: { id: approvedBooking1Id } });
    assert.equal(b1Check.status, 'APPROVED');
  });

  it('enforces RBAC, shift rules, maintenance blocks, and overlap prevention on allocation', async () => {
    const slot1Start = new Date(2026, 11, 28, 9, 0).toISOString();
    const slot1End = new Date(2026, 11, 28, 12, 0).toISOString();

    assert.equal(
      (
        await api('/scheduling/allocate', {
          method: 'POST',
          token: farmerToken,
          body: {
            bookingId: approvedBooking1Id,
            machineryId: machine1Id,
            operatorId: op1Id,
            scheduledStart: slot1Start,
            scheduledEnd: slot1End,
          },
        })
      ).status,
      403
    );

    const maintAttempt = await api('/scheduling/allocate', {
      method: 'POST',
      token: managerToken,
      body: {
        bookingId: approvedBooking1Id,
        machineryId: maintMachineId,
        operatorId: op1Id,
        scheduledStart: slot1Start,
        scheduledEnd: slot1End,
      },
    });
    assert.equal(maintAttempt.status, 409);

    const ok1 = await api('/scheduling/allocate', {
      method: 'POST',
      token: managerToken,
      body: {
        bookingId: approvedBooking1Id,
        machineryId: machine1Id,
        operatorId: op1Id,
        scheduledStart: slot1Start,
        scheduledEnd: slot1End,
        bufferMinutes: 30,
      },
    });
    assert.equal(ok1.status, 201);
    assert.equal(ok1.body.data.allocation.booking.status, 'SCHEDULED');

    // Overlapping machine (within 30m buffer: 12:15 starts before 12:00 + 30m)
    const machineConflict = await api('/scheduling/allocate', {
      method: 'POST',
      token: managerToken,
      body: {
        bookingId: approvedBooking2Id,
        machineryId: machine1Id,
        operatorId: op2Id,
        scheduledStart: new Date(2026, 11, 28, 12, 15).toISOString(),
        scheduledEnd: new Date(2026, 11, 28, 14, 0).toISOString(),
        bufferMinutes: 30,
      },
    });
    assert.equal(machineConflict.status, 409);

    // Overlapping operator with different machine
    const operatorConflict = await api('/scheduling/allocate', {
      method: 'POST',
      token: managerToken,
      body: {
        bookingId: approvedBooking2Id,
        machineryId: machine2Id,
        operatorId: op1Id,
        scheduledStart: new Date(2026, 11, 28, 10, 0).toISOString(),
        scheduledEnd: new Date(2026, 11, 28, 11, 30).toISOString(),
        bufferMinutes: 30,
      },
    });
    assert.equal(operatorConflict.status, 409);

    // Non-overlapping slot after buffer (14:00 - 16:00) succeeds
    const ok2 = await api('/scheduling/allocate', {
      method: 'POST',
      token: managerToken,
      body: {
        bookingId: approvedBooking2Id,
        machineryId: machine1Id,
        operatorId: op1Id,
        scheduledStart: new Date(2026, 11, 28, 14, 0).toISOString(),
        scheduledEnd: new Date(2026, 11, 28, 16, 0).toISOString(),
        bufferMinutes: 30,
      },
    });
    assert.equal(ok2.status, 201);
  });
});
