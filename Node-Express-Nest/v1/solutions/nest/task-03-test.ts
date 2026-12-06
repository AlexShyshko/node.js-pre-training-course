import 'reflect-metadata';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { LifecycleModule } from './task-03.js';

describe('Task 3: Request Lifecycle Exploration', () => {
  let app: INestApplication;
  let baseUrl: string;

  before(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [LifecycleModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.listen(0);
    baseUrl = await app.getUrl();
  });

  after(async () => {
    await app.close();
  });

  it('blocks request at stage 1 (Guard) with 403 when x-api-key is missing', async () => {
    const res = await fetch(`${baseUrl}/lifecycle/items/7`);
    assert.equal(res.status, 403);
  });

  it('rejects invalid parameter at stage 3 (Pipe) with 400', async () => {
    const res = await fetch(`${baseUrl}/lifecycle/items/abc`, {
      headers: { 'x-api-key': 'secret-123' },
    });
    assert.equal(res.status, 400);
  });

  it('executes Guard -> Interceptor (Before) -> Pipe -> Route Handler -> Interceptor (After)', async () => {
    const res = await fetch(`${baseUrl}/lifecycle/items/7`, {
      headers: { 'x-api-key': 'secret-123' },
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.itemId, 7);
    assert.deepEqual(body.executionOrder, [
      '1. Guard',
      '2. Interceptor (Before)',
      '3. Pipe',
      '4. Route Handler',
      '5. Interceptor (After)',
    ]);
  });
});