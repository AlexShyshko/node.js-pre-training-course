import { Module } from '@nestjs/common';
import { LoggerModule, MathModule } from '../task-01.js';
import { AuditModule } from '../task-02.js';
import { LifecycleModule } from '../task-03.js';

@Module({
    imports: [LoggerModule, MathModule, AuditModule, LifecycleModule],
})
export class AppModule {}
