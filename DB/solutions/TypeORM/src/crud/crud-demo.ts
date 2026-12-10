import { AppDataSource } from '../data-source';
import { TodoStatus } from '../entities/todo';
import { createTodo, readTodo, updateTodo, deleteTodo, readLogs } from './crud';
import { connectRedis, redisClient } from '../redis';
import { dh } from '../../../../../dye-hard/dye-hard.obf.js';

async function runCrudDemo() {
    await AppDataSource.initialize();
    await connectRedis();

    try {

        const createdTodo = await createTodo(
            'To win Jesus Quintana',
            'Call Walter to not postpone the game',
            3,
        );
        dh.log('1. CREATED TODO:', dh.BRIGHT_COLORS.green_bright);
        dh.log(createdTodo, dh.BRIGHT_COLORS.yellow_bright);

        dh.log('2a. FIRST READ (Expect Cache MISS)', dh.BRIGHT_COLORS.cyan_bright);
        let userTodos = await readTodo({ user_id: createdTodo.user.id });
        dh.log(
            `2a. FIRST READ: ${userTodos.length} todos found for user ${createdTodo.user.name}`,
            dh.BRIGHT_COLORS.green_bright,
        );
        dh.log('2b. SECOND READ (Expect Cache HIT)', dh.BRIGHT_COLORS.cyan_bright);
        userTodos = await readTodo({ user_id: createdTodo.user.id });
        dh.log(
            `2b. SECOND READ: ${userTodos.length} todos found in cache for user ${createdTodo.user.name}`,
            dh.BRIGHT_COLORS.green_bright,
        );

        const updatedTodo = await updateTodo(createdTodo.id, {
            status: TodoStatus.COMPLETED,
            description: 'Me and Walter have won! Donny would be proud of us!',
        });
        dh.log('3. UPDATED TODO:', dh.BRIGHT_COLORS.green_bright);
        dh.log(updatedTodo, dh.BRIGHT_COLORS.yellow_bright);

        const isDeleted = await deleteTodo(createdTodo.id);
        dh.log(`4. DELETED TODO ID ${createdTodo.id}: ${isDeleted ? 'deleted' : 'not deleted'}`, dh.BRIGHT_COLORS.green_bright);

        const auditLogs = await readLogs({ todo_id: createdTodo.id });
        dh.log('5. AUDIT LOGS:', dh.BRIGHT_COLORS.green_bright);
        dh.log(auditLogs, dh.BRIGHT_COLORS.yellow_bright);
    } finally {
        if (redisClient.isOpen) {
            await redisClient.quit();
        }
        await AppDataSource.destroy();
    }
}

runCrudDemo().catch((error) => {
    dh.log(`CRUD error: ${(error as Error)?.message}`, dh.BRIGHT_BACKGROUNDS.red_bright_bgc);
    process.exit(1);
});