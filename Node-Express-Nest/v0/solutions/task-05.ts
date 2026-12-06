// NestJS Controller for /todos
import { Controller, Get } from '@nestjs/common';

@Controller('todos')
export class TodosController {
  @Get()
  getTodos() {
    // TODO: implement
    // ./nest-app/todo/todo.controller.ts
  }
}

// Tested on NodeJS 26.13.1
// Run nest tests from root. Install "@nestjs/testing" before (npm --prefix Node-Express-Nest/v0/solutions/nest-app install -D @nestjs/testing@^10.0.0)
// npx jest --roots Node-Express-Nest/v0/solutions/nest-app --testMatch "**/*.spec.ts" --globals '{"ts-jest":{"tsconfig":"Node-Express-Nest/v0/solutions/nest-app/tsconfig.json"}}' --verbose --watchAll=false