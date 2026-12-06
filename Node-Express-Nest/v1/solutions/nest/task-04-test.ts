import 'reflect-metadata';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TodoModule } from './task-04.js';

describe('Task 4: ToDo CRUD with DTOs & ValidationPipe', () => {
  let app: INestApplication;
  let baseUrl: string;

  before(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [TodoModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.listen(0);
    baseUrl = await app.getUrl();
  });

  after(async () => {
    await app.close();
  });

  it('rejects invalid CreateTodoDto payloads with 400', async () => {
    const res = await fetch(`${baseUrl}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '', unknownProp: 123 }),
    });
    assert.equal(res.status, 400);
  });

  it('performs full CRUD lifecycle using CreateTodoDto and UpdateTodoDto', async () => {
    const createRes = await fetch(`${baseUrl}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Master NestJS Pipes', description: 'ValidationPipe' }),
    });
    const created = await createRes.json();
    assert.equal(createRes.status, 201);
    assert.equal(created.title, 'Master NestJS Pipes');

    const updateRes = await fetch(`${baseUrl}/todos/${created.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: true }),
    });
    const updated = await updateRes.json();
    assert.equal(updateRes.status, 200);
    assert.equal(updated.completed, true);

    const deleteRes = await fetch(`${baseUrl}/todos/${created.id}`, { method: 'DELETE' });
    assert.equal(deleteRes.status, 200);

    const getDeletedRes = await fetch(`${baseUrl}/todos/${created.id}`);
    assert.equal(getDeletedRes.status, 404);
  });
});