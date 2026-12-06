import 'reflect-metadata';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TodoOrmModule } from './task-05.js';

describe('Task 5: TypeORM Integration with DTO Mapping', () => {
  let app: INestApplication;
  let baseUrl: string;

  before(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [TodoOrmModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.listen(0);
    baseUrl = await app.getUrl();
  });

  after(async () => {
    await app.close();
  });

  it('persists TodoEntity via Repository and maps to external TodoResponseDto without leaking internal columns', async () => {
    const createRes = await fetch(`${baseUrl}/db-todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Persist with TypeORM', description: 'Verify Entity <-> DTO mapping' }),
    });
    const dto = await createRes.json();

    assert.equal(createRes.status, 201);
    assert.equal(dto.title, 'Persist with TypeORM');
    assert.equal(dto.isCompleted, false);
    assert.equal(typeof dto.createdAtIso, 'string');
    assert.equal(dto.internalAuditHash, undefined); // Internal DB column is excluded by TodoMapper

    const updateRes = await fetch(`${baseUrl}/db-todos/${dto.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: true }),
    });
    const updated = await updateRes.json();
    assert.equal(updated.isCompleted, true);
  });
});