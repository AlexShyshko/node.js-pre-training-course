import { describe, it, before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import app from './app/app.js';

describe('Task 2: Params and Queries Challenge with Validation', () => {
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

    it('accepts valid request and query parameters', async () => {
        const response = await fetch(`http://localhost:${port}/users/42?active=true`);
        const body = await response.json();

        assert.equal(response.status, 200);
        assert.equal(body.message, 'User 42 is active.');
    });

    it('declines invalid id path parameter', async () => {
        const response = await fetch(`http://localhost:${port}/users/fourty-two?active=true`);
        // const body = await response.json();
        const text = await response.text();

        assert.equal(response.status, 400);
        assert.match(text, /Validation failed\./);
        // assert.equal(body.errors[0], 'Invalid user id: fourty-two. Parameter "id" must be a valid number.');
    });

    it('declines invalid active query parameter', async () => {
        const response = await fetch(`http://localhost:${port}/users/42?active=yes`);
        // const body = await response.json();
        const text = await response.text();

        assert.equal(response.status, 400);
        assert.match(text, /Validation failed\./);
        // assert.equal(body.errors[0], 'Invalid active query: yes. Query parameter "active" must be "true" or "false".');
    });
});