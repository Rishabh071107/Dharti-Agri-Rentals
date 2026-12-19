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
  'a4.manager@dhartiagri.local',
  'a4.farmer1@dhartiagri.local',
  'a4.farmer2@dhartiagri.local',
];
const testCatName = 'A4 Test Rotavator';

let managerToken;
let farmer1Token;
let farmer2Token;
let farmer1Id;
let farmer2Id;
let field1Id;
let field2Id;
let categoryId;
let booking1Id;
let booking2Id;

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

describe('Phase A4 — Booking Management', () => {
  before(async () => {
    await prisma.booking.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.machineryCategory.deleteMany({ where: { name: testCatName } });
    await prisma.user.deleteMany({ where: { email: { in: testEmails } } });

    const passwordHash = await bcrypt.hash('Password123!', 10);

    const manager = await prisma.user.create({
      data: {
        name: 'A4 Manager',
        email: 'a4.manager@dhartiagri.local',
        passwordHash,
        role: 'MANAGER',
        isActive: true,
      },
    });
    managerToken = jwt.sign({ sub: manager.id, role: 'MANAGER' }, env.jwtSecret, {
      expiresIn: '1h',
    });

    const f1User = await prisma.user.create({
      data: {
        name: 'A4 Farmer 1',
        email: 'a4.farmer1@dhartiagri.local',
        passwordHash,
        role: 'FARMER',
        isActive: true,
      },
    });
    const f1 = await prisma.farmerProfile.create({
      data: {
        userId: f1User.id,
        farmerCode: 'FRM-A4-01',
        address: 'Plot 1',
        village: 'Kharifpur',
        district: 'Indore',
        state: 'Madhya Pradesh',
      },
    });
    farmer1Id = f1.id;
    farmer1Token = jwt.sign({ sub: f1User.id, role: 'FARMER' }, env.jwtSecret, {
      expiresIn: '1h',
    });

    const field1 = await prisma.farmerField.create({
      data: {
        farmerId: farmer1Id,
        fieldName: 'A4 Field 1',
        area: 5.0,
        areaUnit: 'ACRE',
        village: 'Kharifpur',
        locationDescription: 'North Gate',
      },
    });
    field1Id = field1.id;

    const f2User = await prisma.user.create({
      data: {
        name: 'A4 Farmer 2',
        email: 'a4.farmer2@dhartiagri.local',
        passwordHash,
        role: 'FARMER',
        isActive: true,
      },
    });
    const f2 = await prisma.farmerProfile.create({
      data: {
        userId: f2User.id,
        farmerCode: 'FRM-A4-02',
        address: 'Plot 2',
        village: 'Devgarh',
        district: 'Ujjain',
        state: 'Madhya Pradesh',
      },
    });
    farmer2Id = f2.id;
    farmer2Token = jwt.sign({ sub: f2User.id, role: 'FARMER' }, env.jwtSecret, {
      expiresIn: '1h',
    });

    const field2 = await prisma.farmerField.create({
      data: {
        farmerId: farmer2Id,
        fieldName: 'A4 Field 2',
        area: 3.0,
        areaUnit: 'ACRE',
        village: 'Devgarh',
        locationDescription: 'South Gate',
      },
    });
    field2Id = field2.id;

    const category = await prisma.machineryCategory.create({
      data: { name: testCatName, description: 'A4 test category' },
    });
    categoryId = category.id;

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api/v1`;
        resolve();
      });
    });
  });

  after(async () => {
    await prisma.booking.deleteMany({
      where: { farmer: { user: { email: { in: testEmails } } } },
    });
    await prisma.machineryCategory.deleteMany({ where: { name: testCatName } });
    await prisma.user.deleteMany({ where: { email: { in: testEmails } } });
    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('creates booking without modifying registered field area and rejects mismatched farmer-field', async () => {
    const res = await api('/bookings', {
      method: 'POST',
      token: farmer1Token,
      body: {
        fieldId: field1Id,
        machineryCategoryId: categoryId,
        requestedArea: 3.5,
        areaUnit: 'ACRE',
        preferredDate: '2026-12-25',
        locationDescription: 'North Gate',
        notes: 'Morning slot preferred',
      },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.booking.status, 'PENDING');
    assert.ok(res.body.data.booking.bookingNumber.startsWith('BKG-'));
    booking1Id = res.body.data.booking.id;

    const dbField = await prisma.farmerField.findUnique({ where: { id: field1Id } });
    assert.equal(Number(dbField.area), 5.0);

    const mismatched = await api('/bookings', {
      method: 'POST',
      token: managerToken,
      body: {
        farmerId: farmer1Id,
        fieldId: field2Id,
        machineryCategoryId: categoryId,
        requestedArea: 2.0,
        areaUnit: 'ACRE',
        preferredDate: '2026-12-25',
        locationDescription: 'Mismatch',
      },
    });
    assert.equal(mismatched.status, 400);
  });

  it('enforces RBAC and farmer ownership on bookings', async () => {
    assert.equal(
      (await api(`/bookings/${booking1Id}/approve`, { method: 'POST', token: farmer1Token }))
        .status,
      403
    );
    assert.equal((await api(`/bookings/${booking1Id}`, { token: farmer2Token })).status, 403);
    assert.equal(
      (await api(`/bookings/${booking1Id}/cancel`, { method: 'POST', token: farmer2Token }))
        .status,
      403
    );
  });

  it('supports approval, rejection with reason, cancellation, and farmer booking history', async () => {
    const approved = await api(`/bookings/${booking1Id}/approve`, {
      method: 'POST',
      token: managerToken,
    });
    assert.equal(approved.status, 200);
    assert.equal(approved.body.data.booking.status, 'APPROVED');

    const reApprove = await api(`/bookings/${booking1Id}/approve`, {
      method: 'POST',
      token: managerToken,
    });
    assert.equal(reApprove.status, 409);

    const b2 = await api('/bookings', {
      method: 'POST',
      token: farmer2Token,
      body: {
        fieldId: field2Id,
        machineryCategoryId: categoryId,
        requestedArea: 2.5,
        areaUnit: 'ACRE',
        preferredDate: '2026-12-26',
        locationDescription: 'South Gate',
      },
    });
    assert.equal(b2.status, 201);
    booking2Id = b2.body.data.booking.id;

    const rejected = await api(`/bookings/${booking2Id}/reject`, {
      method: 'POST',
      token: managerToken,
      body: { rejectionReason: 'No machines free in Devgarh on that date' },
    });
    assert.equal(rejected.status, 200);
    assert.equal(rejected.body.data.booking.status, 'REJECTED');

    const history = await api(`/farmers/${farmer1Id}/bookings`, { token: farmer1Token });
    assert.equal(history.status, 200);
    assert.equal(history.body.data.bookings.length, 1);
    assert.equal(history.body.data.bookings[0].id, booking1Id);
  });
});
