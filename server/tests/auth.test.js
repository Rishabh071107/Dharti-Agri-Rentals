import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';
import { env } from '../src/config/env.js';

let server;
let baseUrl;
const testEmail = 'auth.test.farmer@dhartiagri.local';
const inactiveEmail = 'auth.test.inactive@dhartiagri.local';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, body: json };
}

describe('Authentication Foundation (F3)', () => {
  before(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: [testEmail, inactiveEmail] } },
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
      where: { email: { in: [testEmail, inactiveEmail] } },
    });
    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('rejects public registration with a privileged role', async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Privileged Attempt',
        email: testEmail,
        password: 'Password123!',
        role: 'OWNER',
      },
    });
    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  it('rejects registration with an invalid email', async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Bad Email',
        email: 'not-an-email',
        password: 'Password123!',
      },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('rejects registration with a weak password', async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Weak Pass',
        email: testEmail,
        password: 'short',
      },
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('registers a valid farmer account without exposing passwordHash', async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Ramesh Kumar',
        email: testEmail,
        password: 'Password123!',
      },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, testEmail);
    assert.equal(res.body.data.user.role, 'FARMER');
    assert.equal(res.body.data.user.passwordHash, undefined);
    assert.ok(res.body.data.token);
  });

  it('rejects duplicate email registration', async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Duplicate User',
        email: testEmail,
        password: 'Password123!',
      },
    });
    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('rejects login with an invalid password', async () => {
    const res = await request('/auth/login', {
      method: 'POST',
      body: {
        email: testEmail,
        password: 'WrongPassword123!',
      },
    });
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('logs in with valid credentials and fetches current user', async () => {
    const loginRes = await request('/auth/login', {
      method: 'POST',
      body: {
        email: testEmail,
        password: 'Password123!',
      },
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.success, true);
    assert.equal(loginRes.body.data.user.passwordHash, undefined);

    const token = loginRes.body.data.token;
    const meRes = await request('/auth/me', { token });
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.user.email, testEmail);
    assert.equal(meRes.body.data.user.passwordHash, undefined);

    const logoutRes = await request('/auth/logout', { method: 'POST', token });
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutRes.body.success, true);
  });

  it('rejects /auth/me with missing, invalid, or expired token', async () => {
    const missing = await request('/auth/me');
    assert.equal(missing.status, 401);

    const invalid = await request('/auth/me', { token: 'invalid.jwt.token' });
    assert.equal(invalid.status, 401);

    const expiredToken = jwt.sign({ sub: 'some-id', role: 'FARMER' }, env.jwtSecret, {
      expiresIn: -10,
    });
    const expired = await request('/auth/me', { token: expiredToken });
    assert.equal(expired.status, 401);
  });

  it('rejects login for an inactive user', async () => {
    const passwordHash = await bcrypt.hash('Password123!', 10);
    await prisma.user.create({
      data: {
        name: 'Inactive User',
        email: inactiveEmail,
        passwordHash,
        role: 'FARMER',
        isActive: false,
      },
    });

    const res = await request('/auth/login', {
      method: 'POST',
      body: {
        email: inactiveEmail,
        password: 'Password123!',
      },
    });
    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });
});
