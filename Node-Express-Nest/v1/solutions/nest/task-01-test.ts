import 'reflect-metadata';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import { LoggerService, MathController, MathModule, MathService } from './task-01.js';

describe('Task 1: Modular NestJS Setup', () => {
  it('encapsulates LoggerService in LoggerModule and injects it into MathService and MathController', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [MathModule],
    }).compile();

    const logger = moduleRef.get(LoggerService);
    const mathService = moduleRef.get(MathService);
    const mathController = moduleRef.get(MathController);

    assert.ok(logger instanceof LoggerService);
    assert.equal(mathService.add(4, 6), 10);
    assert.deepEqual(mathController.multiply('3', '7'), { operation: 'multiply', result: 21 });
  });
});