import { AppDataSource } from './data-source';
import { UserEntity } from './entities/user';
import { TodoEntity } from './entities/todo';
import { connectRedis, redisClient } from './redis';
import { dh } from '../../../../dye-hard/dye-hard.obf.js';

AppDataSource.initialize()
    .then(async () => {
        dh.log(
            `Connected to PostgreSQL DB "${process.env.DB_NAME}" on ${process.env.DB_HOST}:${process.env.DB_PORT}`,
            dh.BRIGHT_COLORS.blue_bright,
        );

        await connectRedis();
        dh.log(`Connected to Redis on ${process.env.REDIS_URL}`, dh.BRIGHT_COLORS.cyan_bright);

        try {
            const userRepo = AppDataSource.getRepository(UserEntity);
            const todoRepo = AppDataSource.getRepository(TodoEntity);
            const usersCount = await userRepo.count();
            const todosCount = await todoRepo.count();
            dh.log(`DB contains: ${usersCount} users, ${todosCount} todos.`, dh.BRIGHT_COLORS.green_bright);

            await redisClient.set('stats:counts', JSON.stringify({ usersCount, todosCount }), { EX: 60 });
            const cachedStats = await redisClient.get('stats:counts');
            dh.log(`Redis cached stats: ${cachedStats}`, dh.BRIGHT_COLORS.magenta_bright);

            const emptyTables: string[] = [];
            if (Number(usersCount) === 0) emptyTables.push('users');
            if (Number(todosCount) === 0) emptyTables.push('todos');
            if (emptyTables.length !== 0) {
                dh.log(`Empty DB tables found: ${emptyTables.join(', ')}. Seed them.`, dh.BRIGHT_COLORS.yellow_bright);
            }
        } catch (error) {
            dh.log(
                `${(error as Error).message}. Execute the DB migration first.`,
                dh.COLORS.yellow,
                dh.BACKGROUNDS.red_bgc,
            );
            if (redisClient.isOpen) {
                await redisClient.quit();
            }
            await AppDataSource.destroy();
            process.exit(1);
        }

        if (redisClient.isOpen) {
            await redisClient.quit();
        }

        await AppDataSource.destroy();
    })
    .catch((error) => console.log(error));
