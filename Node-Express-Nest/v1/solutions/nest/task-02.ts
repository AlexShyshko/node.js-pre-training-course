import { Controller, Get, Injectable, Module, Param, Inject } from '@nestjs/common';
import { LoggerModule, LoggerService } from './task-01.js';

@Injectable()
export class UserService {
    private readonly users = new Map<number, { id: number; username: string; role: string }>([
        [1, { id: 1, username: 'alice', role: 'admin' }],
        [2, { id: 2, username: 'bob', role: 'member' }],
    ]);

    constructor(@Inject(LoggerService) private readonly logger: LoggerService) {}

    getUserById(id: number) {
        this.logger.log('UserService', `Fetching user with id=${id}`);
        return this.users.get(id) ?? null;
    }
}

@Injectable()
export class AuditService {
    private readonly logs: string[] = [];

    constructor(
        @Inject(UserService) private readonly userService: UserService,
        @Inject(LoggerService) private readonly logger: LoggerService,
    ) {}

    auditUserLookup(userId: number) {
        const user = this.userService.getUserById(userId);
        const entry = user
            ? `AUDIT_OK: Found user "${user.username}" (id=${user.id})`
            : `AUDIT_MISSING: No user found for id=${userId}`;

        this.logs.push(entry);
        this.logger.log('AuditService', entry);
        return { user, auditEntry: entry };
    }

    getAuditLogs(): string[] {
        return [...this.logs];
    }
}

@Controller('audit')
export class AuditController {
    constructor(@Inject(AuditService) private readonly auditService: AuditService) {}

    @Get('users/:id')
    auditUser(@Param('id') id: string) {
        return this.auditService.auditUserLookup(Number(id));
    }
}

@Module({
    imports: [LoggerModule],
    controllers: [AuditController],
    providers: [UserService, AuditService],
    exports: [UserService, AuditService],
})
export class AuditModule {}

// Tested on NodeJS 26.13.1

// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// npm --prefix Node-Express-Nest/v1/solutions/nest/app start

// Run tests (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// npm --prefix Node-Express-Nest/v1/solutions/nest/app run test:2