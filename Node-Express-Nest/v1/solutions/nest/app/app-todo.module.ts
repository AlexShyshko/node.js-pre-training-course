import { Module } from '@nestjs/common';
import { TodoModule } from '../task-04.js';
import { TodoOrmModule } from '../task-05.js';

@Module({
    imports: [TodoModule, TodoOrmModule],
})
export class AppTodoModule {}
