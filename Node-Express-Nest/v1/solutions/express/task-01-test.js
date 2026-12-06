import { describe, it, before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import app from './app/app.js';

describe('Task 1: Middleware Playground', () => {

    let port;
    let logs;
    const originalLog = console.log;

    before(async () => {
        const server = await app.start(3000);
        port = server.address().port;
    });

    after(async () => {
        await app.stop();
    });

    beforeEach(() => {
        logs = [];
        console.log = (...args) => {
            logs.push(args.join(' '));
            originalLog(...args);
        };
    });

    afterEach(() => {
        console.log = originalLog;
    });

    it('injects a valid X-Request-Id UUID header', async () => {
        const response = await fetch(`http://localhost:${port}/inspect-middlewares`);
        const requestId = response.headers.get('x-request-id');

        assert.equal(response.status, 200);
        assert.equal(typeof requestId, 'string');
        assert.equal(requestId.length, 36);
        assert.deepEqual(
            [requestId[8], requestId[13], requestId[18], requestId[23]],
            ['-', '-', '-', '-']
        );
    });

    it('executes and logs middlewares in exact order', async () => {
        const response = await fetch(`http://localhost:${port}/inspect-middlewares`);
        const body = await response.json();

        assert.deepEqual(body.middlewareExecutionOrder, ['loggerMiddleware', 'timerMiddleware', 'customHeaderInjectorMiddleware']);
        await new Promise((resolve) => setImmediate(resolve));
        assert.ok(logs[0].includes('[1. Logger middleware] request GET /inspect-middlewares'));
        assert.ok(logs[1].includes('[2. Timer middleware] Started'));
        assert.ok(logs[2].includes('[3. Header Injector] Added header X-Request-Id'));
    });

});