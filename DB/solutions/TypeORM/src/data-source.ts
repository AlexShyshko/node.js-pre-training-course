import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { UserEntity } from './entities/user';
import { TodoEntity } from './entities/todo';
import { AuditLogEntity } from './entities/audit-log';

export const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    synchronize: false,
    logging: false,
    entities: [UserEntity, TodoEntity, AuditLogEntity],
    migrations: ['src/migrations/*.ts'],
    subscribers: [],
});