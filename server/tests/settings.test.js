import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';
import * as notificationService from '../src/modules/notifications/notification.service.js';

let server;
let baseUrl;
let ownerUser;
let farmerUser;
let ownerToken;
let farmerToken;

const ownerEmail = 'settings.test.owner@dhartiagri.local';
const farmerEmail = 'settings.test.farmer@dhartiagri.local';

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

describe('Owner Settings Module', () => {
  before(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: [ownerEmail, farmerEmail] } },
    });

    const passwordHash = await bcrypt.hash('OwnerPass@123', 10);
    ownerUser = await prisma.user.create({
      data: {
        name: 'Settings Test Owner',
        email: ownerEmail,
        passwordHash,
        role: 'OWNER',
        isActive: true,
      },
    });
    farmerUser = await prisma.user.create({
      data: {
        name: 'Settings Test Farmer',
        email: farmerEmail,
        passwordHash,
        role: 'FARMER',
        isActive: true,
      },
    });

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api/v1`;
        resolve();
      });
    });

    const loginOwner = await api('/auth/login', {
      method: 'POST',
      body: { email: ownerEmail, password: 'OwnerPass@123' },
    });
    ownerToken = loginOwner.body.data.token;

    const loginFarmer = await api('/auth/login', {
      method: 'POST',
      body: { email: farmerEmail, password: 'OwnerPass@123' },
    });
    farmerToken = loginFarmer.body.data.token;
  });

  after(async () => {
    if (ownerUser && farmerUser) {
      await prisma.user.deleteMany({
        where: { id: { in: [ownerUser.id, farmerUser.id] } },
      });
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('enforces OWNER-only access to business settings and system info', async () => {
    const bizRes = await api('/settings/business', { token: farmerToken });
    assert.equal(bizRes.status, 403);

    const sysRes = await api('/settings/system-info', { token: farmerToken });
    assert.equal(sysRes.status, 403);
  });

  it('reads, validates, and updates business settings', async () => {
    if (!prisma.businessSettings) return;

    const getRes = await api('/settings/business', { token: ownerToken });
    assert.equal(getRes.status, 200);
    assert.ok(getRes.body.data.settings.businessName);

    const invalidTime = await api('/settings/business', {
      method: 'PATCH',
      token: ownerToken,
      body: { openingTime: '18:00', closingTime: '08:00' },
    });
    assert.equal(invalidTime.status, 400);

    const updateRes = await api('/settings/business', {
      method: 'PATCH',
      token: ownerToken,
      body: {
        openingTime: '06:00',
        closingTime: '20:00',
        defaultBufferMinutes: 30,
        bighaToAcreFactor: 0.625,
        upiId: 'dhartiagri@upi',
      },
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.settings.upiId, 'dhartiagri@upi');
  });

  it('updates owner profile and validates current password on change-password', async () => {
    const accRes = await api('/settings/account', {
      method: 'PATCH',
      token: ownerToken,
      body: { name: 'Updated Owner Name', email: ownerEmail, phone: '9876543210' },
    });
    assert.equal(accRes.status, 200);
    assert.equal(accRes.body.data.user.name, 'Updated Owner Name');
    assert.equal(accRes.body.data.user.passwordHash, undefined);

    const wrongPwd = await api('/settings/account/change-password', {
      method: 'POST',
      token: ownerToken,
      body: {
        currentPassword: 'WrongPassword@1',
        newPassword: 'NewOwnerPass@123',
        confirmPassword: 'NewOwnerPass@123',
      },
    });
    assert.equal(wrongPwd.status, 401);

    const okPwd = await api('/settings/account/change-password', {
      method: 'POST',
      token: ownerToken,
      body: {
        currentPassword: 'OwnerPass@123',
        newPassword: 'NewOwnerPass@123',
        confirmPassword: 'NewOwnerPass@123',
      },
    });
    assert.equal(okPwd.status, 200);
  });

  it('persists notification preferences and respects disabled categories', async () => {
    if (!prisma.notificationPreference || !prisma.notification) return;

    const patchRes = await api('/settings/notifications/preferences', {
      method: 'PATCH',
      token: ownerToken,
      body: {
        preferences: [{ category: 'FUEL', inAppEnabled: false }],
      },
    });
    assert.equal(patchRes.status, 200);

    const skipped = await notificationService.createNotification({
      userId: ownerUser.id,
      title: 'Fuel alert',
      message: 'Should be skipped when disabled',
      type: 'WARNING',
      category: 'FUEL',
    });
    assert.equal(skipped, null);
  });

  it('returns safe system info without exposing secrets', async () => {
    const res = await api('/settings/system-info', { token: ownerToken });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.info.applicationName, 'Dharti Agri Rentals');
    assert.equal(res.body.data.info.databaseStatus, 'CONNECTED');
    assert.equal(res.body.data.info.jwtSecret, undefined);
    assert.equal(res.body.data.info.databaseUrl, undefined);
  });
});
