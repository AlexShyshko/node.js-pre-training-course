import { describe, it, before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import app from './app/app-todo.js';

describe('Task 5: Request Logging and Metrics Middleware', () => {
    let port;

    before(async () => {
        const server = await app.start(3000);
        port = server.address().port;
    });

    after(async () => {
        await app.stop();
    });

    beforeEach(() => {});

    afterEach(() => {});

    it('tracks requests and exposes stats via GET /metrics', async () => {
        const getTodosRes = await fetch(`http://localhost:${port}/todos`);
        assert.equal(getTodosRes.status, 200);

        const postTodoRes = await fetch(`http://localhost:${port}/todos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: 'Metrics test todo' }),
        });
        assert.equal(postTodoRes.status, 201);

        const metricsRes = await fetch(`http://localhost:${port}/metrics`);
        const body = await metricsRes.json();

        assert.equal(metricsRes.status, 200);
        assert.equal(body.success, true);
        assert.equal(body.data.totalRequests, 2);
        assert.equal(typeof body.data.totalResponseTimeSec, 'number');
        assert.equal(typeof body.data.averageResponseTimeSec, 'number');
        assert.equal(body.data.requestsByMethod.GET, 1);
        assert.equal(body.data.requestsByMethod.POST, 1);
        assert.equal(body.data.requestsByStatus['200'], 1);
        assert.equal(body.data.requestsByStatus['201'], 1);
    });

    it('counts failed validation requests in metrics', async () => {
        const invalidRes = await fetch(`http://localhost:${port}/todos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({}),
        });
        assert.equal(invalidRes.status, 400);

        const metricsRes = await fetch(`http://localhost:${port}/metrics`);
        const body = await metricsRes.json();

        assert.equal(metricsRes.status, 200);
        assert.equal(body.data.requestsByStatus['400'], 1);
    });

    it('exposes analytics stats via GET /analytics', async () => {
        const response = await fetch(`http://localhost:${port}/analytics`);
        const body = await response.json();

        assert.equal(response.status, 200);
        assert.equal(body.success, true);
        assert.equal(body.data.totalCreated, 1);
        assert.equal(body.data.errors, 1);
    });

    it('exposes recent events log via GET /events', async () => {
        const response = await fetch(`http://localhost:${port}/events`);
        const body = await response.json();

        assert.equal(response.status, 200);
        assert.equal(body.success, true);
        assert.ok(Array.isArray(body.data));
        assert.equal(body.count, body.data.length);
        assert.ok(body.count >= 2);
    });
});