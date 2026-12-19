import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';
import { env } from '../src/config/env.js';
import { convertToAcres } from '../src/utils/areaUnits.js';

let server;
let baseUrl;

const testEmails = [
  'a2.manager@dhartiagri.local',
  'a2.operator@dhartiagri.local',
  'a2.farmer1@dhartiagri.local',
  'a2.farmer2@dhartiagri.local',
];

let managerToken;
let operatorToken;
let farmer1Token;
let farmer2Token;
let farmer1ProfileId;
let farmer2ProfileId;
let field1Id;
let field2Id;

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

describe('Phase A2 — Field Management', () => {
  before(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: testEmails } },
    });

    const passwordHash = await bcrypt.hash('Password123!', 10);

    const manager = await prisma.user.create({
      data: {
        name: 'A2 Manager',
        email: 'a2.manager@dhartiagri.local',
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
        name: 'A2 Operator',
        email: 'a2.operator@dhartiagri.local',
        passwordHash,
        role: 'OPERATOR',
        isActive: true,
      },
    });
    operatorToken = jwt.sign({ sub: operator.id, role: 'OPERATOR' }, env.jwtSecret, {
      expiresIn: '1h',
    });

    const f1User = await prisma.user.create({
      data: {
        name: 'A2 Farmer 1',
        email: 'a2.farmer1@dhartiagri.local',
        passwordHash,
        role: 'FARMER',
        isActive: true,
      },
    });
    const f1Profile = await prisma.farmerProfile.create({
      data: {
        userId: f1User.id,
        farmerCode: 'FRM-A2-01',
        address: 'Plot 1',
        village: 'Kharifpur',
        district: 'Indore',
        state: 'Madhya Pradesh',
      },
    });
    farmer1ProfileId = f1Profile.id;
    farmer1Token = jwt.sign({ sub: f1User.id, role: 'FARMER' }, env.jwtSecret, {
      expiresIn: '1h',
    });

    const f2User = await prisma.user.create({
      data: {
        name: 'A2 Farmer 2',
        email: 'a2.farmer2@dhartiagri.local',
        passwordHash,
        role: 'FARMER',
        isActive: true,
      },
    });
    const f2Profile = await prisma.farmerProfile.create({
      data: {
        userId: f2User.id,
        farmerCode: 'FRM-A2-02',
        address: 'Plot 2',
        village: 'Devgarh',
        district: 'Ujjain',
        state: 'Madhya Pradesh',
      },
    });
    farmer2ProfileId = f2Profile.id;
    farmer2Token = jwt.sign({ sub: f2User.id, role: 'FARMER' }, env.jwtSecret, {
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

  it('validates configurable area unit conversions without assuming universal BIGHA', () => {
    assert.equal(convertToAcres(2, 'HECTARE'), 4.9421);
    assert.equal(convertToAcres(4, 'BIGHA'), null);
    assert.equal(convertToAcres(4, 'BIGHA', { bighaToAcre: 0.625 }), 2.5);
  });

  it('allows manager to register multiple fields for a farmer and rejects invalid area', async () => {
    const f1 = await api('/fields', {
      method: 'POST',
      token: managerToken,
      body: {
        farmerId: farmer1ProfileId,
        fieldName: 'East River Plot',
        area: 4.5,
        areaUnit: 'ACRE',
        village: 'Kharifpur',
        locationDescription: 'Near river bridge',
      },
    });
    assert.equal(f1.status, 201);
    assert.equal(f1.body.data.field.areaInAcres, 4.5);
    field1Id = f1.body.data.field.id;

    const f2 = await api('/fields', {
      method: 'POST',
      token: managerToken,
      body: {
        farmerId: farmer1ProfileId,
        fieldName: 'West Bigha Plot',
        area: 6,
        areaUnit: 'BIGHA',
        village: 'Kharifpur',
        locationDescription: 'West road',
      },
    });
    assert.equal(f2.status, 201);
    assert.equal(f2.body.data.field.areaInAcres, null);
    field2Id = f2.body.data.field.id;

    const invalidArea = await api('/fields', {
      method: 'POST',
      token: managerToken,
      body: {
        farmerId: farmer1ProfileId,
        fieldName: 'Zero Plot',
        area: 0,
        areaUnit: 'ACRE',
        village: 'Kharifpur',
        locationDescription: 'Invalid',
      },
    });
    assert.equal(invalidArea.status, 400);
  });

  it('supports farmer self-registration of fields and enforces ownership', async () => {
    const ownCreate = await api('/fields', {
      method: 'POST',
      token: farmer2Token,
      body: {
        fieldName: 'Farmer2 Own Plot',
        area: 2.0,
        areaUnit: 'HECTARE',
        village: 'Devgarh',
        locationDescription: 'South boundary',
      },
    });
    assert.equal(ownCreate.status, 201);
    const f2FieldId = ownCreate.body.data.field.id;

    const crossCreate = await api('/fields', {
      method: 'POST',
      token: farmer2Token,
      body: {
        farmerId: farmer1ProfileId,
        fieldName: 'Spoofed Plot',
        area: 3,
        areaUnit: 'ACRE',
        village: 'Kharifpur',
        locationDescription: 'Unauthorized',
      },
    });
    assert.equal(crossCreate.status, 403);

    const farmer2List = await api('/fields', { token: farmer2Token });
    assert.equal(farmer2List.status, 200);
    assert.equal(farmer2List.body.data.length, 1);
    assert.equal(farmer2List.body.data[0].id, f2FieldId);

    assert.equal((await api(`/fields/${field1Id}`, { token: farmer2Token })).status, 403);
    assert.equal(
      (
        await api(`/fields/${field1Id}`, {
          method: 'PATCH',
          token: farmer2Token,
          body: { fieldName: 'Hacked' },
        })
      ).status,
      403
    );
    assert.equal(
      (await api(`/farmers/${farmer1ProfileId}/fields`, { token: farmer2Token })).status,
      403
    );
    assert.equal((await api('/fields', { token: operatorToken })).status, 403);
  });

  it('supports filtering, updating, status toggling, and /farmers/:id/fields', async () => {
    const byFarmer = await api(`/farmers/${farmer1ProfileId}/fields`, { token: managerToken });
    assert.equal(byFarmer.status, 200);
    assert.equal(byFarmer.body.data.fields.length, 2);

    const byUnit = await api(`/fields?farmerId=${farmer1ProfileId}&areaUnit=BIGHA`, {
      token: managerToken,
    });
    assert.equal(byUnit.status, 200);
    assert.equal(byUnit.body.data.length, 1);
    assert.equal(byUnit.body.data[0].id, field2Id);

    const updated = await api(`/fields/${field1Id}`, {
      method: 'PATCH',
      token: managerToken,
      body: { fieldName: 'East River Plot Updated', area: 5.0 },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.field.fieldName, 'East River Plot Updated');

    const toggled = await api(`/fields/${field1Id}/status`, {
      method: 'PATCH',
      token: managerToken,
      body: { isActive: false },
    });
    assert.equal(toggled.status, 200);
    assert.equal(toggled.body.data.field.isActive, false);
  });
});
