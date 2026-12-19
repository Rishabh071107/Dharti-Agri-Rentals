import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';
import { env } from '../src/config/env.js';

let server;
let baseUrl;

const roleEmails = {
  OWNER: 'rbac.owner@dhartiagri.local',
  MANAGER: 'rbac.manager@dhartiagri.local',
  OPERATOR: 'rbac.operator@dhartiagri.local',
  FARMER: 'rbac.farmer@dhartiagri.local',
  FARMER_TWO: 'rbac.farmer2@dhartiagri.local',
  MECHANIC: 'rbac.mechanic@dhartiagri.local',
};

const users = {};
const tokens = {};

async function request(path, { token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${baseUrl}${path}`, { method: 'GET', headers });
  const body = await res.json();
  return { status: res.status, body };
}

describe('Role-Based Access Control (F4)', () => {
  before(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(roleEmails) } },
    });

    const passwordHash = await bcrypt.hash('Password123!', 10);

    const roleMapping = [
      ['OWNER', 'OWNER'],
      ['MANAGER', 'MANAGER'],
      ['OPERATOR', 'OPERATOR'],
      ['FARMER', 'FARMER'],
      ['FARMER_TWO', 'FARMER'],
      ['MECHANIC', 'MECHANIC'],
    ];

    for (const [key, role] of roleMapping) {
      const created = await prisma.user.create({
        data: {
          name: `Test ${key}`,
          email: roleEmails[key],
          passwordHash,
          role,
          isActive: true,
        },
      });
      users[key] = created;
      tokens[key] = jwt.sign({ sub: created.id, role: created.role }, env.jwtSecret, {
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
    await prisma.user.deleteMany({
      where: { email: { in: Object.values(roleEmails) } },
    });
    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('rejects unauthenticated requests to protected RBAC routes', async () => {
    const res = await request('/rbac/owner-only');
    assert.equal(res.status, 401);
  });

  it('allows OWNER on owner-only and manager-area, rejects on farmer-area', async () => {
    assert.equal((await request('/rbac/owner-only', { token: tokens.OWNER })).status, 200);
    assert.equal((await request('/rbac/manager-area', { token: tokens.OWNER })).status, 200);
    assert.equal((await request('/rbac/farmer-area', { token: tokens.OWNER })).status, 403);
  });

  it('allows MANAGER on manager-area, rejects on owner-only', async () => {
    assert.equal((await request('/rbac/manager-area', { token: tokens.MANAGER })).status, 200);
    assert.equal((await request('/rbac/owner-only', { token: tokens.MANAGER })).status, 403);
  });

  it('allows OPERATOR on operator-area, rejects on manager-area and owner-only', async () => {
    assert.equal((await request('/rbac/operator-area', { token: tokens.OPERATOR })).status, 200);
    assert.equal((await request('/rbac/manager-area', { token: tokens.OPERATOR })).status, 403);
    assert.equal((await request('/rbac/owner-only', { token: tokens.OPERATOR })).status, 403);
  });

  it('allows FARMER on farmer-area, rejects on operator-area and manager-area', async () => {
    assert.equal((await request('/rbac/farmer-area', { token: tokens.FARMER })).status, 200);
    assert.equal((await request('/rbac/operator-area', { token: tokens.FARMER })).status, 403);
    assert.equal((await request('/rbac/manager-area', { token: tokens.FARMER })).status, 403);
  });

  it('allows MECHANIC on mechanic-area, rejects on farmer-area and owner-only', async () => {
    assert.equal((await request('/rbac/mechanic-area', { token: tokens.MECHANIC })).status, 200);
    assert.equal((await request('/rbac/farmer-area', { token: tokens.MECHANIC })).status, 403);
    assert.equal((await request('/rbac/owner-only', { token: tokens.MECHANIC })).status, 403);
  });

  it('enforces record ownership for self vs other user vs elevated roles', async () => {
    const ownScope = await request(`/rbac/users/${users.FARMER.id}/scope`, {
      token: tokens.FARMER,
    });
    assert.equal(ownScope.status, 200);

    const otherFarmerScope = await request(`/rbac/users/${users.FARMER_TWO.id}/scope`, {
      token: tokens.FARMER,
    });
    assert.equal(otherFarmerScope.status, 403);

    const managerScope = await request(`/rbac/users/${users.FARMER.id}/scope`, {
      token: tokens.MANAGER,
    });
    assert.equal(managerScope.status, 200);

    const ownerScope = await request(`/rbac/users/${users.FARMER.id}/scope`, {
      token: tokens.OWNER,
    });
    assert.equal(ownerScope.status, 200);
  });
});
