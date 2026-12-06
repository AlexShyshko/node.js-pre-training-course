import {
    ArgumentMetadata,
    BadRequestException,
    CallHandler,
    CanActivate,
    Controller,
    ExecutionContext,
    ForbiddenException,
    Get,
    Inject,
    Injectable,
    Module,
    NestInterceptor,
    Param,
    PipeTransform,
    Req,
    UseGuards,
    UseInterceptors,
    Optional,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Observable, tap } from 'rxjs';
import { dh } from '../../../../dye-hard/dye-hard.obf.js';

@Injectable()
export class ApiKeyGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const req = context.switchToHttp().getRequest();
        req.executionOrder = ['1. Guard'];
        dh.log('[1. Guard] Checking x-api-key header', dh.BRIGHT_COLORS.cyan_bright);

        if (req.headers['x-api-key'] !== 'secret-123') {
            dh.log('[1. Guard] Access denied!', dh.COLORS.red);
            throw new ForbiddenException('Access denied: valid x-api-key header required');
        }
        return true;
    }
}

@Injectable()
export class ExecutionOrderInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
        const req = context.switchToHttp().getRequest();
        req.executionOrder.push('2. Interceptor (Before)');
        dh.log('[2. Interceptor] Before route handler', dh.COLORS.yellow);

        return next.handle().pipe(
            tap((responseBody) => {
                req.executionOrder.push('5. Interceptor (After)');
                dh.log('[5. Interceptor] After route handler', dh.BRIGHT_COLORS.yellow_bright);
                if (responseBody && typeof responseBody === 'object') {
                    (responseBody as Record<string, unknown>).executionOrder = [...req.executionOrder];
                }
            }),
        );
    }
}

@Injectable()
export class PositiveIntPipe implements PipeTransform<string, number> {
    constructor(@Optional() @Inject(REQUEST) private readonly req?: { executionOrder?: string[] }) {}

    transform(value: string, metadata: ArgumentMetadata): number {
        this.req?.executionOrder?.push('3. Pipe');
        dh.log(`[3. Pipe] Validating & transforming "${metadata.data}"=${value}`, dh.BRIGHT_COLORS.magenta_bright);
        const num = Number(value);
        if (!Number.isInteger(num) || num <= 0) {
            throw new BadRequestException(`Parameter "${metadata.data}" must be a positive integer`);
        }
        return num;
    }
}

@Controller('lifecycle')
export class LifecycleController {
    @Get('items/:id')
    @UseGuards(ApiKeyGuard)
    @UseInterceptors(ExecutionOrderInterceptor)
    inspectLifecycle(@Param('id', PositiveIntPipe) id: number, @Req() req: { executionOrder: string[] }) {
        req.executionOrder.push('4. Route Handler');
        dh.log(`[4. Route Handler] Handling id=${id}`, dh.BRIGHT_COLORS.green_bright);
        return { itemId: id };
    }
}

@Module({
    controllers: [LifecycleController],
    providers: [PositiveIntPipe],
})
export class LifecycleModule {}

// Tested on NodeJS 26.13.1

// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// npm --prefix Node-Express-Nest/v1/solutions/nest/app start

// Run tests (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// npm --prefix Node-Express-Nest/v1/solutions/nest/app run test:3