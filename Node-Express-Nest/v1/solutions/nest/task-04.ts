import {
    Body,
    Controller,
    Delete,
    Get,
    Injectable,
    Module,
    NotFoundException,
    Param,
    ParseIntPipe,
    Post,
    Put,
    ValidationPipe,
    Inject,
} from '@nestjs/common';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateTodoDto {
    @IsString()
    @IsNotEmpty({ message: 'Title is required' })
    title!: string;

    @IsOptional()
    @IsString()
    description?: string;
}

export class UpdateTodoDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    title?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsBoolean()
    completed?: boolean;
}

export interface Todo {
    id: number;
    title: string;
    description: string;
    completed: boolean;
}

@Injectable()
export class TodoService {
    private nextId = 1;
    private readonly todos: Todo[] = [
        { id: this.nextId++, title: 'Setup NestJS DTOs', description: 'Add class-validator rules', completed: false },
    ];

    findAll(): Todo[] {
        return this.todos;
    }

    findOne(id: number): Todo {
        const todo = this.todos.find((t) => t.id === id);
        if (!todo) throw new NotFoundException(`Todo #${id} not found`);
        return todo;
    }

    create(dto: CreateTodoDto): Todo {
        const todo: Todo = {
            id: this.nextId++,
            title: dto.title.trim(),
            description: dto.description ?? '',
            completed: false,
        };
        this.todos.push(todo);
        return todo;
    }

    update(id: number, dto: UpdateTodoDto): Todo {
        const todo = this.findOne(id);
        if (dto.title !== undefined) todo.title = dto.title.trim();
        if (dto.description !== undefined) todo.description = dto.description;
        if (dto.completed !== undefined) todo.completed = dto.completed;
        return todo;
    }

    remove(id: number): { deleted: boolean } {
        const index = this.todos.findIndex((t) => t.id === id);
        if (index === -1) throw new NotFoundException(`Todo #${id} not found`);
        this.todos.splice(index, 1);
        return { deleted: true };
    }
}

const dtoPipe = (expectedType: new () => object) =>
    new ValidationPipe({
        expectedType,
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    });

@Controller('todos')
export class TodoController {
    constructor(@Inject(TodoService) private readonly todoService: TodoService) {}

    @Get()
    findAll() {
        return this.todoService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.todoService.findOne(id);
    }

    @Post()
    create(@Body(dtoPipe(CreateTodoDto)) dto: CreateTodoDto) {
        return this.todoService.create(dto);
    }

    @Put(':id')
    update(@Param('id', ParseIntPipe) id: number, @Body(dtoPipe(UpdateTodoDto)) dto: UpdateTodoDto) {
        return this.todoService.update(id, dto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.todoService.remove(id);
    }
}

@Module({
    controllers: [TodoController],
    providers: [TodoService],
    exports: [TodoService],
})
export class TodoModule {}

// Tested on NodeJS 26.13.1

// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// npm --prefix Node-Express-Nest/v1/solutions/nest/app start

// Run tests (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// npm --prefix Node-Express-Nest/v1/solutions/nest/app run test:4