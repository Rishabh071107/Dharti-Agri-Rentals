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
  OWNER: 'fuel.owner@dhartiagri.local',
  MANAGER: 'fuel.manager@dhartiagri.local',
  OPERATOR: 'fuel.operator@dhartiagri.local',
  FARMER: 'fuel.farmer@dhartiagri.local',
  MECHANIC: 'fuel.mechanic@dhartiagri.local',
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

describe('Phase B4 — Fuel Management', () => {
  before(async () => {
    await prisma.fuelRecord.deleteMany({
      where: { machineryId: { startsWith: 'b4-test-mach-' } },
    });
    await prisma.auditLog.deleteMany({
      where: { entityType: 'FuelRecord' },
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
      ['MECHANIC', 'MECHANIC'],
    ];

    for (const [key, role] of definitions) {
      const user = await prisma.user.create({
        data: {
          name: `Fuel ${key}`,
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
    await prisma.fuelRecord.deleteMany({
      where: { machineryId: { startsWith: 'b4-test-mach-' } },
    });
    await prisma.auditLog.deleteMany({
      where: { entityType: 'FuelRecord' },
    });
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(testEmails) } },
    });
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('creates fuel records and calculates totalCost on the backend', async () => {
    const res = await api('/fuel', {
      method: 'POST',
      token: tokens.MANAGER,
      body: {
        machineryId: 'b4-test-mach-001',
        machineryName: 'John Deere 5050D',
        machineCode: 'TR-B4-01',
        jobId: 'b4-job-001',
        jobNumber: 'JOB-B4-001',
        quantityLitres: 42.5,
        pricePerLitre: 94.2,
        fuelDate: '2026-12-18T10:00:00.000Z',
        supplier: 'IndianOil Pump',
      },
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    // 42.5 * 94.2 = 4003.50
    assert.equal(Number(res.body.data.totalCost), 4003.5);
    assert.equal(Number(res.body.data.quantityLitres), 42.5);
  });

  it('rejects non-positive quantity or price per litre', async () => {
    const badQty = await api('/fuel', {
      method: 'POST',
      token: tokens.OWNER,
      body: {
        machineryId: 'b4-test-mach-001',
        machineryName: 'John Deere 5050D',
        quantityLitres: 0,
        pricePerLitre: 95,
      },
    });
    assert.equal(badQty.status, 400);

    const badPrice = await api('/fuel', {
      method: 'POST',
      token: tokens.OWNER,
      body: {
        machineryId: 'b4-test-mach-001',
        machineryName: 'John Deere 5050D',
        quantityLitres: 10,
        pricePerLitre: -5,
      },
    });
    assert.equal(badPrice.status, 400);
  });

  it('filters by machinery and date and aggregates fuel summary reports', async () => {
    await api('/fuel', {
      method: 'POST',
      token: tokens.OPERATOR,
      body: {
        machineryId: 'b4-test-mach-002',
        machineryName: 'Mahindra 575 DI',
        quantityLitres: 20,
        pricePerLitre: 95,
        fuelDate: '2026-12-19T08:00:00.000Z',
      },
    });

    const machHist = await api('/fuel/machinery/b4-test-mach-001', {
      token: tokens.OWNER,
    });
    assert.equal(machHist.status, 200);
    assert.equal(machHist.body.data.totalEntries, 1);
    assert.equal(Number(machHist.body.data.totalLitres), 42.5);
    assert.equal(Number(machHist.body.data.totalCost), 4003.5);

    const summaryRes = await api(
      '/fuel/summary?fromDate=2026-12-18&toDate=2026-12-19&machineryId=b4-test-mach-001',
      { token: tokens.MANAGER }
    );
    assert.equal(summaryRes.status, 200);
    assert.equal(summaryRes.body.data.totalEntries, 1);
    assert.equal(Number(summaryRes.body.data.totalCost), 4003.5);
  });

  it('enforces RBAC for FARMER, MECHANIC, and OPERATOR scoping', async () => {
    const farmerRes = await api('/fuel', { token: tokens.FARMER });
    assert.equal(farmerRes.status, 403);

    const mechRes = await api('/fuel', { token: tokens.MECHANIC });
    assert.equal(mechRes.status, 403);

    // OPERATOR can only view their own recorded entries
    const opList = await api('/fuel', { token: tokens.OPERATOR });
    assert.equal(opList.status, 200);
    assert.ok(opList.body.data.every((r) => r.recordedById === users.OPERATOR.id));

    const mgrList = await api('/fuel?machineryId=b4-test-mach-001', {
      token: tokens.MANAGER,
    });
    const managerEntryId = mgrList.body.data[0].id;

    const opForbidden = await api(`/fuel/${managerEntryId}`, {
      token: tokens.OPERATOR,
    });
    assert.equal(opForbidden.status, 403);
  });
});
