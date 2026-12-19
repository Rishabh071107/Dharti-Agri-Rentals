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
  'a1.manager@dhartiagri.local',
  'a1.operator@dhartiagri.local',
  'a1.farmer1@dhartiagri.local',
  'a1.farmer2@dhartiagri.local',
];

let managerToken;
let operatorToken;
let farmer1Token;
let farmer1ProfileId;
let farmer2ProfileId;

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

describe('Phase A1 — Farmer Management', () => {
  before(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: testEmails } },
    });

    const passwordHash = await bcrypt.hash('Password123!', 10);

    const manager = await prisma.user.create({
      data: {
        name: 'A1 Manager',
        email: 'a1.manager@dhartiagri.local',
        passwordHash,
        role: 'MANAGER',
        isActive: true,
      },
    });
    managerToken = jwt.sign({ sub: manager.id, role: 'MANAGER' }, env.jwtSecret, {
      expiresIn: '1h',
    });

    const operator = await prisma.user.create({
      data: {
        name: 'A1 Operator',
        email: 'a1.operator@dhartiagri.local',
        passwordHash,
        role: 'OPERATOR',
        isActive: true,
      },
    });
    operatorToken = jwt.sign({ sub: operator.id, role: 'OPERATOR' }, env.jwtSecret, {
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
    await prisma.user.deleteMany({
      where: { email: { in: testEmails } },
    });
    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('allows manager to register farmers and rejects duplicate email or invalid input', async () => {
    const create1 = await api('/farmers', {
      method: 'POST',
      token: managerToken,
      body: {
        name: 'Mahesh Patel',
        email: 'a1.farmer1@dhartiagri.local',
        phone: '9876543210',
        password: 'Password123!',
        address: 'Plot 14, East Road',
        village: 'Sonpur',
        district: 'Indore',
        state: 'Madhya Pradesh',
        preferredLanguage: 'hi',
      },
    });
    assert.equal(create1.status, 201);
    assert.equal(create1.body.success, true);
    assert.ok(create1.body.data.farmer.farmerCode.startsWith('FRM-'));
    assert.equal(create1.body.data.farmer.user.passwordHash, undefined);
    farmer1ProfileId = create1.body.data.farmer.id;

    const create2 = await api('/farmers', {
      method: 'POST',
      token: managerToken,
      body: {
        name: 'Kiran Verma',
        email: 'a1.farmer2@dhartiagri.local',
        phone: '9123456789',
        address: 'Lane 2',
        village: 'A1UniqueVillage',
        district: 'Ujjain',
        state: 'Madhya Pradesh',
      },
    });
    assert.equal(create2.status, 201);
    farmer2ProfileId = create2.body.data.farmer.id;

    const dup = await api('/farmers', {
      method: 'POST',
      token: managerToken,
      body: {
        name: 'Dup Farmer',
        email: 'a1.farmer1@dhartiagri.local',
        phone: '9876543210',
        address: 'Plot 14',
        village: 'Sonpur',
        district: 'Indore',
        state: 'Madhya Pradesh',
      },
    });
    assert.equal(dup.status, 409);

    const invalid = await api('/farmers', {
      method: 'POST',
      token: managerToken,
      body: { name: 'X' },
    });
    assert.equal(invalid.status, 400);
  });

  it('supports listing, phone/name search, village filtering, and detail retrieval', async () => {
    const byPhone = await api('/farmers?search=9876543210', { token: managerToken });
    assert.equal(byPhone.status, 200);
    assert.equal(byPhone.body.data.length, 1);
    assert.equal(byPhone.body.data[0].id, farmer1ProfileId);

    const byVillage = await api('/farmers?village=A1UniqueVillage', { token: managerToken });
    assert.equal(byVillage.status, 200);
    assert.equal(byVillage.body.data.length, 1);
    assert.equal(byVillage.body.data[0].id, farmer2ProfileId);

    const detail = await api(`/farmers/${farmer1ProfileId}`, { token: managerToken });
    assert.equal(detail.status, 200);
    assert.equal(detail.body.data.farmer.village, 'Sonpur');
  });

  it('allows manager to update farmer details and status', async () => {
    const updated = await api(`/farmers/${farmer1ProfileId}`, {
      method: 'PATCH',
      token: managerToken,
      body: { village: 'Sonpur Kalan', phone: '9998887776' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.farmer.village, 'Sonpur Kalan');
    assert.equal(updated.body.data.farmer.user.phone, '9998887776');

    const deactivated = await api(`/farmers/${farmer1ProfileId}/status`, {
      method: 'PATCH',
      token: managerToken,
      body: { isActive: false },
    });
    assert.equal(deactivated.status, 200);
    assert.equal(deactivated.body.data.farmer.isActive, false);

    const loginBlocked = await api('/auth/login', {
      method: 'POST',
      body: { email: 'a1.farmer1@dhartiagri.local', password: 'Password123!' },
    });
    assert.equal(loginBlocked.status, 403);

    const reactivated = await api(`/farmers/${farmer1ProfileId}/status`, {
      method: 'PATCH',
      token: managerToken,
      body: { isActive: true },
    });
    assert.equal(reactivated.status, 200);

    const loginOk = await api('/auth/login', {
      method: 'POST',
      body: { email: 'a1.farmer1@dhartiagri.local', password: 'Password123!' },
    });
    assert.equal(loginOk.status, 200);
    farmer1Token = loginOk.body.data.token;
  });

  it('enforces RBAC and farmer ownership rules', async () => {
    assert.equal((await api('/farmers', { token: operatorToken })).status, 403);
    assert.equal((await api('/farmers', { token: farmer1Token })).status, 403);

    const ownMe = await api('/farmers/me', { token: farmer1Token });
    assert.equal(ownMe.status, 200);
    assert.equal(ownMe.body.data.farmer.id, farmer1ProfileId);

    const ownBookings = await api(`/farmers/${farmer1ProfileId}/bookings`, {
      token: farmer1Token,
    });
    assert.equal(ownBookings.status, 200);
    assert.deepEqual(ownBookings.body.data.bookings, []);

    const otherFarmer = await api(`/farmers/${farmer2ProfileId}`, {
      token: farmer1Token,
    });
    assert.equal(otherFarmer.status, 403);

    const otherUpdate = await api(`/farmers/${farmer2ProfileId}`, {
      method: 'PATCH',
      token: farmer1Token,
      body: { village: 'Hacked' },
    });
    assert.equal(otherUpdate.status, 403);
  });
});
