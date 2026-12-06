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
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, Repository } from 'typeorm';
import { CreateTodoDto, UpdateTodoDto } from './task-04.js';

@Entity('todos')
export class TodoEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'varchar' })
    title!: string;

    @Column({ type: 'varchar', default: '' })
    description!: string;

    @Column({ type: 'boolean', default: false })
    completed!: boolean;

    @Column({ type: 'varchar', default: 'internal-only' })
    internalAuditHash!: string;

    @CreateDateColumn({ type: 'datetime' })
    createdAt!: Date;
}

export class TodoResponseDto {
    id!: number;
    title!: string;
    description!: string;
    isCompleted!: boolean;
    createdAtIso!: string;
}

export class TodoMapper {
    static toEntity(dto: CreateTodoDto): Partial<TodoEntity> {
        return {
            title: dto.title.trim(),
            description: dto.description ?? '',
            completed: false,
            internalAuditHash: `sha256-${Date.now()}`,
        };
    }

    static toResponseDto(entity: TodoEntity): TodoResponseDto {
        return {
            id: entity.id,
            title: entity.title,
            description: entity.description,
            isCompleted: entity.completed,
            createdAtIso: entity.createdAt.toISOString(),
        };
    }
}

@Injectable()
export class TodoOrmService {
    constructor(
        @InjectRepository(TodoEntity)
        private readonly todoRepository: Repository<TodoEntity>,
    ) {}

    async findAll(): Promise<TodoResponseDto[]> {
        const entities = await this.todoRepository.find();
        return entities.map(TodoMapper.toResponseDto);
    }

    async findOne(id: number): Promise<TodoResponseDto> {
        const entity = await this.todoRepository.findOneBy({ id });
        if (!entity) throw new NotFoundException(`DB Todo #${id} not found`);
        return TodoMapper.toResponseDto(entity);
    }

    async create(dto: CreateTodoDto): Promise<TodoResponseDto> {
        const entity = this.todoRepository.create(TodoMapper.toEntity(dto));
        const saved = await this.todoRepository.save(entity);
        return TodoMapper.toResponseDto(saved);
    }

    async update(id: number, dto: UpdateTodoDto): Promise<TodoResponseDto> {
        const entity = await this.todoRepository.findOneBy({ id });
        if (!entity) throw new NotFoundException(`DB Todo #${id} not found`);

        if (dto.title !== undefined) entity.title = dto.title.trim();
        if (dto.description !== undefined) entity.description = dto.description;
        if (dto.completed !== undefined) entity.completed = dto.completed;

        const saved = await this.todoRepository.save(entity);
        return TodoMapper.toResponseDto(saved);
    }

    async remove(id: number): Promise<{ deleted: boolean }> {
        const result = await this.todoRepository.delete(id);
        if (!result.affected) throw new NotFoundException(`DB Todo #${id} not found`);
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

@Controller('db-todos')
export class TodoOrmController {
    constructor(@Inject(TodoOrmService) private readonly service: TodoOrmService) {}

    @Get()
    findAll() {
        return this.service.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.service.findOne(id);
    }

    @Post()
    create(@Body(dtoPipe(CreateTodoDto)) dto: CreateTodoDto) {
        return this.service.create(dto);
    }

    @Put(':id')
    update(@Param('id', ParseIntPipe) id: number, @Body(dtoPipe(UpdateTodoDto)) dto: UpdateTodoDto) {
        return this.service.update(id, dto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.service.remove(id);
    }
}

@Module({
    imports: [
        TypeOrmModule.forRoot({
            type: 'sqljs',
            autoSave: false,
            entities: [TodoEntity],
            synchronize: true,
        }),
        TypeOrmModule.forFeature([TodoEntity]),
    ],
    controllers: [TodoOrmController],
    providers: [TodoOrmService],
    exports: [TodoOrmService],
})
export class TodoOrmModule {}

// Tested on NodeJS 26.13.1

// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// npm --prefix Node-Express-Nest/v1/solutions/nest/app start

// Run tests (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// npm --prefix Node-Express-Nest/v1/solutions/nest/app run test:5