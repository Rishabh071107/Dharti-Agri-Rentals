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
  OWNER: 'maint.owner@dhartiagri.local',
  MANAGER: 'maint.manager@dhartiagri.local',
  MECHANIC_ONE: 'maint.mech1@dhartiagri.local',
  MECHANIC_TWO: 'maint.mech2@dhartiagri.local',
  FARMER: 'maint.farmer@dhartiagri.local',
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

describe('Phase B3 — Machinery Maintenance Management', () => {
  before(async () => {
    await prisma.maintenanceRecord.deleteMany({
      where: { machineryId: { startsWith: 'b3-test-mach-' } },
    });
    await prisma.auditLog.deleteMany({
      where: { entityType: 'MaintenanceRecord' },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });

    const passwordHash = await bcrypt.hash('Password123!', 10);
    const definitions = [
      ['OWNER', 'OWNER'],
      ['MANAGER', 'MANAGER'],
      ['MECHANIC_ONE', 'MECHANIC'],
      ['MECHANIC_TWO', 'MECHANIC'],
      ['FARMER', 'FARMER'],
    ];

    for (const [key, role] of definitions) {
      const user = await prisma.user.create({
        data: {
          name: `Maint ${key}`,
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
    await prisma.maintenanceRecord.deleteMany({
      where: { machineryId: { startsWith: 'b3-test-mach-' } },
    });
    await prisma.auditLog.deleteMany({
      where: { entityType: 'MaintenanceRecord' },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('creates maintenance record, blocks machinery availability when IN_PROGRESS, and restores on completion', async () => {
    const createRes = await api('/maintenance', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        machineryId: 'b3-test-mach-001',
        machineryName: 'John Deere 5050D',
        machineCode: 'TR-B3-01',
        maintenanceType: 'BREAKDOWN',
        description: 'Hydraulic pump pressure drop',
        status: 'IN_PROGRESS',
        assignedMechanicId: users.MECHANIC_ONE.id,
        serviceProvider: 'Kisan Agro Workshop',
      },
    });

    assert.equal(createRes.status, 201);
    const recordId = createRes.body.data.id;
    assert.equal(createRes.body.data.status, 'IN_PROGRESS');

    // Availability check must report machine under maintenance / not allocatable
    const blockedAvail = await api('/maintenance/machinery/b3-test-mach-001/availability', {
      token: tokens.MANAGER,
    });
    assert.equal(blockedAvail.status, 200);
    assert.equal(blockedAvail.body.data.isUnderMaintenance, true);
    assert.equal(blockedAvail.body.data.isAllocatable, false);

    // Assigned mechanic completes the maintenance
    const completeRes = await api(`/maintenance/${recordId}/complete`, {
      method: 'PATCH',
      token: tokens.MECHANIC_ONE,
      body: {
        cost: 4200,
        partsReplaced: 'Hydraulic seal kit',
        nextServiceDate: '2027-03-01T00:00:00.000Z',
        notes: 'Tested under full load',
      },
    });
    assert.equal(completeRes.status, 200);
    assert.equal(completeRes.body.data.status, 'COMPLETED');
    assert.equal(Number(completeRes.body.data.cost), 4200);

    // Availability restored & history preserved
    const histRes = await api('/maintenance/machinery/b3-test-mach-001', {
      token: tokens.OWNER,
    });
    assert.equal(histRes.status, 200);
    assert.equal(histRes.body.data.availability.isUnderMaintenance, false);
    assert.equal(histRes.body.data.availability.isAllocatable, true);
    assert.equal(histRes.body.data.records.length, 1);
  });

  it('tracks scheduled, overdue, and upcoming service reminders', async () => {
    const pastDate = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
    const res = await api('/maintenance', {
      method: 'POST',
      token: tokens.OWNER,
      body: {
        machineryId: 'b3-test-mach-002',
        machineryName: 'Mahindra 575 DI',
        maintenanceType: 'ROUTINE_SERVICE',
        description: '500-hour engine oil and filter service',
        scheduledDate: pastDate,
        status: 'SCHEDULED',
        assignedMechanicId: users.MECHANIC_ONE.id,
      },
    });
    assert.equal(res.status, 201);

    const upcomingRes = await api('/maintenance/upcoming', { token: tokens.MANAGER });
    assert.equal(upcomingRes.status, 200);
    assert.ok(upcomingRes.body.data.overdue.some((r) => r.machineryId === 'b3-test-mach-002'));
    assert.ok(upcomingRes.body.data.serviceDue.some((r) => r.machineryId === 'b3-test-mach-001'));

    const summaryRes = await api('/maintenance/summary', { token: tokens.OWNER });
    assert.equal(summaryRes.status, 200);
    assert.ok(Number(summaryRes.body.data.totalCost) >= 4200);
  });

  it('enforces RBAC for FARMER and assignment scoping for MECHANIC', async () => {
    // FARMER blocked from maintenance
    const farmerList = await api('/maintenance', { token: tokens.FARMER });
    assert.equal(farmerList.status, 403);

    // MECHANIC cannot create maintenance records
    const mechCreate = await api('/maintenance', {
      method: 'POST',
      token: tokens.MECHANIC_ONE,
      body: {
        machineryId: 'b3-test-mach-003',
        machineryName: 'Swaraj 744',
        maintenanceType: 'REPAIR',
        description: 'Unauthorized create',
      },
    });
    assert.equal(mechCreate.status, 403);

    // MECHANIC_TWO cannot view MECHANIC_ONE's assigned maintenance
    const mechOneList = await api('/maintenance', { token: tokens.MECHANIC_ONE });
    assert.equal(mechOneList.status, 200);
    const assignedId = mechOneList.body.data[0].id;

    const mechTwoAccess = await api(`/maintenance/${assignedId}`, {
      token: tokens.MECHANIC_TWO,
    });
    assert.equal(mechTwoAccess.status, 403);
  });
});
