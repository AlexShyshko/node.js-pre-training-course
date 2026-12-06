import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppTodoModule } from './app-todo.module.js';
import { dh } from '../../../../../dye-hard/dye-hard.obf.js';

async function bootstrap() {
    const app = await NestFactory.create(AppTodoModule);
    const port = process.env.PORT ?? 3000;
    await app.listen(port);
    dh.log(`NestJS Todo App (Tasks 4-5) running at http://localhost:${port}`, dh.BACKGROUNDS.cyan_bright_bgc);
}

bootstrap();

// Tested on NodeJS 26.13.1
// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// npm --prefix Node-Express-Nest/v1/solutions/nest/app run start:todo
