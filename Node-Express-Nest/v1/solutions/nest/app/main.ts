import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { dh } from '../../../../../dye-hard/dye-hard.obf.js';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const port = process.env.PORT ?? 3000;
    await app.listen(port);
    dh.log(`NestJS General App (Tasks 1-3) running at http://localhost:${port}`, dh.BACKGROUNDS.yellow_bgc);
}

bootstrap();

// Tested on NodeJS 26.13.1
// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// npm --prefix Node-Express-Nest/v1/solutions/nest/app start