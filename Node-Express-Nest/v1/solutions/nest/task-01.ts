import { Controller, Get, Injectable, Module, Query, Inject } from '@nestjs/common';
import { dh } from '../../../../dye-hard/dye-hard.obf.js';

@Injectable()
export class LoggerService {
    log(context: string, message: string): string {
        const formatted = `[${context}] ${message}`;
        dh.log(formatted, dh.BRIGHT_COLORS.green_bright);
        return formatted;
    }
}

@Module({
    providers: [LoggerService],
    exports: [LoggerService],
})
export class LoggerModule {}

@Injectable()
export class MathService {
    constructor(@Inject(LoggerService) private readonly logger: LoggerService) {}

    add(a: number, b: number): number {
        const sum = a + b;
        this.logger.log('MathService', `add(${a}, ${b}) = ${sum}`);
        return sum;
    }

    multiply(a: number, b: number): number {
        const product = a * b;
        this.logger.log('MathService', `multiply(${a}, ${b}) = ${product}`);
        return product;
    }
}

@Controller('math')
export class MathController {
    constructor(
        @Inject(MathService) private readonly mathService: MathService,
        @Inject(LoggerService) private readonly logger: LoggerService,
    ) {}

    @Get('add')
    add(@Query('a') a: string, @Query('b') b: string) {
        this.logger.log('MathController', `GET /math/add?a=${a}&b=${b}`);
        return { operation: 'add', result: this.mathService.add(Number(a), Number(b)) };
    }

    @Get('multiply')
    multiply(@Query('a') a: string, @Query('b') b: string) {
        this.logger.log('MathController', `GET /math/multiply?a=${a}&b=${b}`);
        return { operation: 'multiply', result: this.mathService.multiply(Number(a), Number(b)) };
    }
}

@Module({
    imports: [LoggerModule],
    controllers: [MathController],
    providers: [MathService],
    exports: [MathService],
})
export class MathModule {}

// Tested on NodeJS 26.13.1

// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// npm --prefix Node-Express-Nest/v1/solutions/nest/app start

// Run tests (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// npm --prefix Node-Express-Nest/v1/solutions/nest/app run test:1