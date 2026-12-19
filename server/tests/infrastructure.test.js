import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { z } from 'zod';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';
import AppError from '../src/utils/AppError.js';
import { validate } from '../src/middleware/validate.middleware.js';
import { errorHandler } from '../src/middleware/error.middleware.js';
import { parsePagination, buildPaginationMeta } from '../src/utils/pagination.js';
import { sendPaginated } from '../src/utils/apiResponse.js';

let mainServer;
let mainBaseUrl;
let testAppServer;
let testAppBaseUrl;

describe('Shared Backend Infrastructure (F6)', () => {
  before(async () => {
    await new Promise((resolve) => {
      mainServer = app.listen(0, () => {
        const { port } = mainServer.address();
        mainBaseUrl = `http://127.0.0.1:${port}/api/v1`;
        resolve();
      });
    });

    const miniApp = express();
    miniApp.use(express.json());
    miniApp.post(
      '/items/:id',
      validate({
        params: z.object({ id: z.string().uuid() }),
        query: z.object({ active: z.enum(['true', 'false']).optional() }),
        body: z.object({ name: z.string().min(2) }),
      }),
      (req, res) => {
        const pagination = parsePagination(req.query, { defaultLimit: 5, maxLimit: 20 });
        return sendPaginated(res, {
          message: 'Items listed',
          data: [{ id: req.params.id, name: req.body.name }],
          pagination: buildPaginationMeta({ ...pagination, total: 12 }),
        });
      }
    );
    miniApp.get('/app-error', () => {
      throw new AppError('Custom operational error', 422, [{ field: 'code', message: 'invalid' }]);
    });
    miniApp.get('/prisma-unique', () => {
      const err = new Error('Unique constraint');
      err.code = 'P2002';
      throw err;
    });
    miniApp.get('/unexpected-error', () => {
      throw new Error('Internal secret failure');
    });
    miniApp.use(errorHandler);

    await new Promise((resolve) => {
      testAppServer = miniApp.listen(0, () => {
        const { port } = testAppServer.address();
        testAppBaseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await prisma.$disconnect();
    await new Promise((resolve) => mainServer.close(resolve));
    await new Promise((resolve) => testAppServer.close(resolve));
  });

  it('reports healthy API and connected PostgreSQL database on /api/v1/health', async () => {
    const res = await fetch(`${mainBaseUrl}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, 'healthy');
    assert.equal(body.data.database, 'connected');
  });

  it('returns consistent 404 JSON for unknown routes', async () => {
    const res = await fetch(`${mainBaseUrl}/does-not-exist`);
    const body = await res.json();
    assert.equal(res.status, 404);
    assert.equal(body.success, false);
    assert.match(body.message, /Route not found/);
  });

  it('validates params, query, and body and returns 400 on invalid input', async () => {
    const badRes = await fetch(`${testAppBaseUrl}/items/not-a-uuid`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A' }),
    });
    const badBody = await badRes.json();
    assert.equal(badRes.status, 400);
    assert.equal(badBody.success, false);
    assert.ok(badBody.errors.length >= 2);

    const validId = '11111111-1111-4111-8111-111111111111';
    const okRes = await fetch(`${testAppBaseUrl}/items/${validId}?page=2&limit=5`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Tractor' }),
    });
    const okBody = await okRes.json();
    assert.equal(okRes.status, 200);
    assert.equal(okBody.success, true);
    assert.deepEqual(okBody.pagination, {
      page: 2,
      limit: 5,
      total: 12,
      totalPages: 3,
    });
  });

  it('handles AppError, Prisma P2002, and unexpected errors without leaking stack traces', async () => {
    const appErrRes = await fetch(`${testAppBaseUrl}/app-error`);
    const appErrBody = await appErrRes.json();
    assert.equal(appErrRes.status, 422);
    assert.equal(appErrBody.success, false);
    assert.equal(appErrBody.message, 'Custom operational error');

    const p2002Res = await fetch(`${testAppBaseUrl}/prisma-unique`);
    assert.equal(p2002Res.status, 409);

    const unexpRes = await fetch(`${testAppBaseUrl}/unexpected-error`);
    const unexpBody = await unexpRes.json();
    assert.equal(unexpRes.status, 500);
    assert.equal(unexpBody.success, false);
    assert.equal(unexpBody.stack, undefined);
    assert.equal(unexpBody.message, 'An unexpected server error occurred');
  });
});
