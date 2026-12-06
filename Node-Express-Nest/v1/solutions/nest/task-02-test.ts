import 'reflect-metadata';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import { LoggerService } from './task-01.js';
import { AuditService, UserService } from './task-02.js';

describe('Task 2: Dependency Injection Chain & Mocking', () => {
  it('resolves the real AuditService -> UserService -> LoggerService chain', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [AuditService, UserService, LoggerService],
    }).compile();

    const auditService = moduleRef.get(AuditService);
    const res = auditService.auditUserLookup(1);

    assert.equal(res.user?.username, 'alice');
    assert.equal(res.auditEntry, 'AUDIT_OK: Found user "alice" (id=1)');
  });

  it('tests AuditService in isolation using mocked UserService and LoggerService', async () => {
    const recordedLogs: string[] = [];
    const mockLogger = {
      log: (ctx: string, msg: string) => {
        const line = `[${ctx}] ${msg}`;
        recordedLogs.push(line);
        return line;
      },
    };
    const mockUserService = {
      getUserById: (id: number) => (id === 42 ? { id: 42, username: 'mock_neo', role: 'admin' } : null),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuditService,
        { provide: UserService, useValue: mockUserService },
        { provide: LoggerService, useValue: mockLogger },
      ],
    }).compile();

    const auditService = moduleRef.get(AuditService);
    const result = auditService.auditUserLookup(42);

    assert.deepEqual(result, {
      user: { id: 42, username: 'mock_neo', role: 'admin' },
      auditEntry: 'AUDIT_OK: Found user "mock_neo" (id=42)',
    });
    assert.deepEqual(recordedLogs, ['[AuditService] AUDIT_OK: Found user "mock_neo" (id=42)']);
  });
});