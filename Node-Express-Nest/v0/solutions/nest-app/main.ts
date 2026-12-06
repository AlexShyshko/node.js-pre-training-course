import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    await app.listen(3000);
    console.log("NestJS app listening on port 3000");
}

bootstrap();

// Tested on NodeJS 26.13.1
// run application with ts-node installed globally. Install "@nestjs/platform-express" before (npm --prefix Node-Express-Nest/v0/solutions/nest-app install @nestjs/platform-express@^10.0.0)
// npx ts-node Node-Express-Nest/v0/solutions/nest-app/main.ts
