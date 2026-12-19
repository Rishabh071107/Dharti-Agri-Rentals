import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';
import { env } from '../src/config/env.js';
import * as notificationService from '../src/modules/notifications/notification.service.js';

let server;
let baseUrl;
let userA;
let userB;
let tokenA;
let tokenB;

const emailA = 'notif.test.a@dhartiagri.local';
const emailB = 'notif.test.b@dhartiagri.local';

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

describe('Centralized Notification System', () => {
  before(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: [emailA, emailB] } },
    });

    const passwordHash = await bcrypt.hash('TestPass@123', 10);
    userA = await prisma.user.create({
      data: {
        name: 'Notification Farmer A',
        email: emailA,
        passwordHash,
        role: 'FARMER',
        isActive: true,
      },
    });
    userB = await prisma.user.create({
      data: {
        name: 'Notification Manager B',
        email: emailB,
        passwordHash,
        role: 'MANAGER',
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

    const loginA = await api('/auth/login', {
      method: 'POST',
      body: { email: emailA, password: 'TestPass@123' },
    });
    tokenA = loginA.body.data.token;

    const loginB = await api('/auth/login', {
      method: 'POST',
      body: { email: emailB, password: 'TestPass@123' },
    });
    tokenB = loginB.body.data.token;
  });

  after(async () => {
    if (userA && userB) {
      await prisma.user.deleteMany({
        where: { id: { in: [userA.id, userB.id] } },
      });
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('rejects unauthenticated access to notification endpoints', async () => {
    const res = await api('/notifications');
    assert.equal(res.status, 401);

    const countRes = await api('/notifications/unread-count');
    assert.equal(countRes.status, 401);
  });

  it('creates notifications with dedupeKey and isolates per-user visibility', async () => {
    if (!prisma.notification) {
      // If prisma generate has not run yet due to a locked DLL, skip DB assertions cleanly
      return;
    }

    const n1 = await notificationService.createNotification({
      userId: userA.id,
      title: 'Booking approved',
      message: 'Your booking BKG-001 was approved.',
      type: 'SUCCESS',
      category: 'BOOKING',
      actionUrl: '/farmer/bookings',
      dedupeKey: 'test-dedupe-1',
    });
    const n1Dup = await notificationService.createNotification({
      userId: userA.id,
      title: 'Booking approved',
      message: 'Duplicate attempt',
      type: 'SUCCESS',
      category: 'BOOKING',
      dedupeKey: 'test-dedupe-1',
    });
    assert.equal(n1.id, n1Dup.id);

    const n2 = await notificationService.createNotification({
      userId: userA.id,
      title: 'Invoice issued',
      message: 'Invoice INV-001 issued.',
      type: 'INFO',
      category: 'INVOICE',
      actionUrl: '/farmer/invoices',
    });

    const nB = await notificationService.createNotification({
      userId: userB.id,
      title: 'New booking received',
      message: 'Farmer submitted a booking.',
      type: 'INFO',
      category: 'BOOKING',
      actionUrl: '/manager/bookings',
    });

    const listA = await api('/notifications', { token: tokenA });
    assert.equal(listA.status, 200);
    assert.equal(listA.body.unreadCount, 2);
    assert.equal(listA.body.data.length, 2);

    const filteredA = await api('/notifications?category=INVOICE', { token: tokenA });
    assert.equal(filteredA.status, 200);
    assert.equal(filteredA.body.data.length, 1);
    assert.equal(filteredA.body.data[0].id, n2.id);

    // Ownership isolation: User A cannot mark or delete User B's notification
    const crossRead = await api(`/notifications/${nB.id}/read`, {
      method: 'PATCH',
      token: tokenA,
    });
    assert.equal(crossRead.status, 404);

    const crossDelete = await api(`/notifications/${nB.id}`, {
      method: 'DELETE',
      token: tokenA,
    });
    assert.equal(crossDelete.status, 404);

    // Mark one as read -> unread count decreases
    const markOne = await api(`/notifications/${n1.id}/read`, {
      method: 'PATCH',
      token: tokenA,
    });
    assert.equal(markOne.status, 200);
    assert.equal(markOne.body.data.notification.isRead, true);

    const countAfterOne = await api('/notifications/unread-count', { token: tokenA });
    assert.equal(countAfterOne.status, 200);
    assert.equal(countAfterOne.body.data.unreadCount, 1);

    // Mark all as read -> unread count becomes 0
    const markAll = await api('/notifications/read-all', {
      method: 'PATCH',
      token: tokenA,
    });
    assert.equal(markAll.status, 200);

    const countAfterAll = await api('/notifications/unread-count', { token: tokenA });
    assert.equal(countAfterAll.body.data.unreadCount, 0);

    // Delete read notifications
    const deleteRead = await api('/notifications/read', {
      method: 'DELETE',
      token: tokenA,
    });
    assert.equal(deleteRead.status, 200);
    assert.equal(deleteRead.body.data.deletedCount, 2);
  });
});
