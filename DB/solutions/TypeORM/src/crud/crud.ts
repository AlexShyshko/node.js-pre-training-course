import { AppDataSource } from '../data-source';
import { TodoEntity, TodoStatus } from '../entities/todo';
import { UserEntity } from '../entities/user';
import { TableOperation, AuditLogEntity } from '../entities/audit-log';
import { redisClient } from '../redis';
import { dh } from '../../../../../dye-hard/dye-hard.obf.js';

function getUserTodosCacheKey(userId: number): string {
    return `todos:user:${userId}`;
}

function getAllTodosCacheKey(): string {
    return 'todos:all';
}

async function invalidateUserTodosCache(userId: number): Promise<void> {
    if (!redisClient.isOpen) {
        return;
    }
    await redisClient.del([getUserTodosCacheKey(userId), getAllTodosCacheKey()]);
}

const todoRepo = AppDataSource.getRepository(TodoEntity);
const userRepo = AppDataSource.getRepository(UserEntity);
const auditLogRepo = AppDataSource.getRepository(AuditLogEntity);

export async function createTodo(
    title: string,
    description: string,
    user_id: number,
    status: TodoStatus = TodoStatus.ACTIVE,
): Promise<TodoEntity> {
    const user = await userRepo.findOneByOrFail({ id: user_id });

    const newTodo = todoRepo.create({
        title,
        description,
        status,
        user,
    });

    const savedNewTodo = await todoRepo.save(newTodo);
    await invalidateUserTodosCache(user_id);
    return savedNewTodo;
}

export async function readTodo(filters?: { status?: TodoStatus; user_id?: number }): Promise<TodoEntity[]> {
    const cacheKey = filters?.user_id ? getUserTodosCacheKey(filters.user_id) : getAllTodosCacheKey();
    let todos: TodoEntity[] = [];
    let isCached = false;

    if (redisClient.isOpen) {
        const cached = await redisClient.get(cacheKey);

        if (cached) {
            dh.log(`[Cache HIT] ${cacheKey}`, dh.BRIGHT_COLORS.green_bright);
            todos = todoRepo.create(JSON.parse(cached));
            isCached = true;
        } else {
            dh.log(`[Cache MISS] ${cacheKey}`, dh.BRIGHT_COLORS.yellow_bright);
        }
    }

    if (!isCached) {
        todos = await todoRepo.find({
            where: {
                ...(filters?.user_id && { user_id: filters.user_id }),
            },
            relations: { user: true },
            order: { id: 'ASC' },
        });

        if (redisClient.isOpen) {
            await redisClient.set(cacheKey, JSON.stringify(todos), { EX: Number(process.env.CACHE_TIME_TO_LIVE_SECONDS) });
        }
    }

    if (filters?.status) {
        todos = todos.filter((todo) => todo.status === filters.status);
    }

    return todos;
}

export async function updateTodo(
    id: number,
    updates: Partial<Pick<TodoEntity, 'title' | 'description' | 'status'>>,
): Promise<TodoEntity> {
    const todo = await todoRepo.findOneByOrFail({ id });

    Object.assign(todo, updates);
    const updatedTodo = await todoRepo.save(todo);
    await invalidateUserTodosCache(updatedTodo.user_id);
    return updatedTodo;
}

export async function deleteTodo(id: number): Promise<boolean> {
    const todo = await todoRepo.findOneBy({ id });
    if (!todo) {
        return false;
    }
    const deletionResult = await todoRepo.delete({ id });
    const affectedRecordsCount = deletionResult.affected ?? 0;
    const isDeleted = affectedRecordsCount > 0;

    if (isDeleted) {
        await invalidateUserTodosCache(todo.user_id);
    }

    return isDeleted;
}

export async function readLogs(filters?: {
    todo_id?: number;
    action?: TableOperation;
    changed_at?: Date;
}): Promise<AuditLogEntity[]> {
    return await auditLogRepo.find({
        where: {
            ...(filters?.todo_id && { todo_id: filters.todo_id }),
            ...(filters?.action && { action: filters.action }),
            ...(filters?.changed_at && { changed_at: filters.changed_at }),
        },
        order: { id: 'ASC' },
    });
}
