import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';

let server;
let baseUrl;

const testEmails = [
  'int.owner@dhartiagri.local',
  'int.manager@dhartiagri.local',
  'int.operator@dhartiagri.local',
  'int.farmer@dhartiagri.local',
  'int.mechanic@dhartiagri.local',
];

async function api(path, { method = 'GET', body, token, origin } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (origin) headers.Origin = origin;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, headers: res.headers, body: json };
}

describe('Foundation Integration (F7)', () => {
  before(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: testEmails } },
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

  it('completes full farmer registration, DB persistence, login, /me, and logout flow', async () => {
    const email = 'int.farmer@dhartiagri.local';
    const password = 'FarmerPass123!';

    const reg = await api('/auth/register', {
      method: 'POST',
      body: { name: 'Integration Farmer', email, password },
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.data.user.role, 'FARMER');

    const dbUser = await prisma.user.findUnique({ where: { email } });
    assert.ok(dbUser);
    assert.notEqual(dbUser.passwordHash, password);
    assert.equal(await bcrypt.compare(password, dbUser.passwordHash), true);

    const login = await api('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    assert.equal(login.status, 200);
    const token = login.body.data.token;

    const me = await api('/auth/me', { token });
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.id, dbUser.id);

    const farmerRoute = await api('/rbac/farmer-area', { token });
    assert.equal(farmerRoute.status, 200);

    const ownerRoute = await api('/rbac/owner-only', { token });
    assert.equal(ownerRoute.status, 403);

    const logout = await api('/auth/logout', { method: 'POST', token });
    assert.equal(logout.status, 200);
  });

  it('verifies OperatorProfile relation and real login-to-RBAC flow for all 5 roles', async () => {
    const password = 'RolePass123!';
    const passwordHash = await bcrypt.hash(password, 10);

    const roleSetup = [
      { role: 'OWNER', email: 'int.owner@dhartiagri.local', allowedPath: '/rbac/owner-only', deniedPath: '/rbac/farmer-area' },
      { role: 'MANAGER', email: 'int.manager@dhartiagri.local', allowedPath: '/rbac/manager-area', deniedPath: '/rbac/owner-only' },
      { role: 'OPERATOR', email: 'int.operator@dhartiagri.local', allowedPath: '/rbac/operator-area', deniedPath: '/rbac/manager-area' },
      { role: 'MECHANIC', email: 'int.mechanic@dhartiagri.local', allowedPath: '/rbac/mechanic-area', deniedPath: '/rbac/owner-only' },
    ];

    for (const item of roleSetup) {
      const created = await prisma.user.create({
        data: {
          name: `Integration ${item.role}`,
          email: item.email,
          passwordHash,
          role: item.role,
          isActive: true,
        },
      });

      if (item.role === 'OPERATOR') {
        const opProfile = await prisma.operatorProfile.create({
          data: {
            userId: created.id,
            employeeCode: 'OP-INT-001',
            hourlyWage: 250.0,
            isAvailable: true,
          },
        });
        assert.equal(opProfile.userId, created.id);
      }

      const login = await api('/auth/login', {
        method: 'POST',
        body: { email: item.email, password },
      });
      assert.equal(login.status, 200);
      const token = login.body.data.token;

      assert.equal((await api(item.allowedPath, { token })).status, 200);
      assert.equal((await api(item.deniedPath, { token })).status, 403);
    }
  });

  it('includes CORS headers for configured client origin on API responses', async () => {
    const res = await api('/health', { origin: 'http://localhost:5173' });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  });
});
