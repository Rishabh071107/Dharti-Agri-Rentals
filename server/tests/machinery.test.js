import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';
import { env } from '../src/config/env.js';
import { isMachineryAllocatable } from '../src/modules/machinery/machinery.service.js';

let server;
let baseUrl;

const testEmails = ['a3.manager@dhartiagri.local', 'a3.farmer@dhartiagri.local'];
const testCatName = 'A3 Test Harvester';
const testCodes = ['MCH-A3-001', 'MCH-A3-002'];

let managerToken;
let farmerToken;
let categoryId;
let machine1Id;
let machine2Id;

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

describe('Phase A3 — Machinery Management', () => {
  before(async () => {
    await prisma.machinery.deleteMany({ where: { machineCode: { in: testCodes } } });
    await prisma.machineryCategory.deleteMany({ where: { name: testCatName } });
    await prisma.user.deleteMany({ where: { email: { in: testEmails } } });

    const passwordHash = await bcrypt.hash('Password123!', 10);

    const manager = await prisma.user.create({
      data: {
        name: 'A3 Manager',
        email: 'a3.manager@dhartiagri.local',
        passwordHash,
        role: 'MANAGER',
        isActive: true,
      },
    });
    managerToken = jwt.sign({ sub: manager.id, role: 'MANAGER' }, env.jwtSecret, {
      expiresIn: '1h',
    });

    const farmer = await prisma.user.create({
      data: {
        name: 'A3 Farmer',
        email: 'a3.farmer@dhartiagri.local',
        passwordHash,
        role: 'FARMER',
        isActive: true,
      },
    });
    farmerToken = jwt.sign({ sub: farmer.id, role: 'FARMER' }, env.jwtSecret, {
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
    await prisma.machinery.deleteMany({ where: { machineCode: { in: testCodes } } });
    await prisma.machineryCategory.deleteMany({ where: { name: testCatName } });
    await prisma.user.deleteMany({ where: { email: { in: testEmails } } });
    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('validates machinery allocatability rule', () => {
    assert.equal(isMachineryAllocatable({ status: 'AVAILABLE' }), true);
    assert.equal(isMachineryAllocatable({ status: 'MAINTENANCE' }), false);
    assert.equal(isMachineryAllocatable({ status: 'INACTIVE' }), false);
    assert.equal(isMachineryAllocatable({ status: 'ALLOCATED' }), false);
    assert.equal(isMachineryAllocatable({ status: 'IN_USE' }), false);
  });

  it('creates machinery category and rejects farmer creating categories or machines', async () => {
    const farmerCat = await api('/machinery/categories', {
      method: 'POST',
      token: farmerToken,
      body: { name: testCatName },
    });
    assert.equal(farmerCat.status, 403);

    const catRes = await api('/machinery/categories', {
      method: 'POST',
      token: managerToken,
      body: { name: testCatName, description: 'Test category' },
    });
    assert.equal(catRes.status, 201);
    categoryId = catRes.body.data.category.id;
  });

  it('registers machinery with rate validation and filters available vs maintenance', async () => {
    const noRates = await api('/machinery', {
      method: 'POST',
      token: managerToken,
      body: {
        categoryId,
        machineCode: 'MCH-A3-BAD',
        name: 'No Rate Machine',
      },
    });
    assert.equal(noRates.status, 400);

    const negativeRate = await api('/machinery', {
      method: 'POST',
      token: managerToken,
      body: {
        categoryId,
        machineCode: 'MCH-A3-NEG',
        name: 'Neg Rate Machine',
        hourlyRate: -50,
      },
    });
    assert.equal(negativeRate.status, 400);

    const m1 = await api('/machinery', {
      method: 'POST',
      token: managerToken,
      body: {
        categoryId,
        machineCode: 'MCH-A3-001',
        name: 'Swaraj 855 FE',
        brand: 'Swaraj',
        model: '855 FE',
        hourlyRate: 800,
        acreageRate: 1300,
        status: 'AVAILABLE',
      },
    });
    assert.equal(m1.status, 201);
    machine1Id = m1.body.data.machinery.id;

    const m2 = await api('/machinery', {
      method: 'POST',
      token: managerToken,
      body: {
        categoryId,
        machineCode: 'MCH-A3-002',
        name: 'Maintenance Tractor',
        hourlyRate: 700,
        status: 'MAINTENANCE',
      },
    });
    assert.equal(m2.status, 201);
    machine2Id = m2.body.data.machinery.id;

    const availRes = await api(`/machinery/available?categoryId=${categoryId}`, {
      token: managerToken,
    });
    assert.equal(availRes.status, 200);
    assert.equal(availRes.body.data.machinery.length, 1);
    assert.equal(availRes.body.data.machinery[0].id, machine1Id);
  });

  it('supports machinery search, detail retrieval, update, and status transitions', async () => {
    const searchRes = await api('/machinery?search=Swaraj', { token: farmerToken });
    assert.equal(searchRes.status, 200);
    assert.ok(searchRes.body.data.some((m) => m.id === machine1Id));

    const detail = await api(`/machinery/${machine1Id}`, { token: managerToken });
    assert.equal(detail.status, 200);
    assert.equal(detail.body.data.machinery.machineCode, 'MCH-A3-001');

    const updated = await api(`/machinery/${machine1Id}`, {
      method: 'PATCH',
      token: managerToken,
      body: { capacity: '52 HP', hourlyRate: 850 },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.machinery.capacity, '52 HP');

    const statusRes = await api(`/machinery/${machine2Id}/status`, {
      method: 'PATCH',
      token: managerToken,
      body: { status: 'INACTIVE' },
    });
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.machinery.status, 'INACTIVE');
  });
});
