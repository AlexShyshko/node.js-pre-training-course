import { describe, it, before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import app from './app/app.js';

describe('Task 3: Centralized Error Handler', () => {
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

    it('throws error for invalid id path parameter and invalid active query parameter', async () => {
        const response = await fetch(`http://localhost:${port}/users/fourty-two?active=no`);
        const body = await response.json();

        assert.equal(response.status, 400);
        assert.equal(body.status, 400);
        assert.ok(body.message);
        assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
        assert.ok(Array.isArray(body.errors) && body.errors.length > 0);
    });
});