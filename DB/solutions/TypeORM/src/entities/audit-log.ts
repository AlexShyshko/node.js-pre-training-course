import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum TableOperation {
    CREATE = 'CREATE',
    READ = 'READ',
    UPDATE = 'UPDATE',
    DELETE = 'DELETE'
}

@Entity('audit_log')
export class AuditLogEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'int' })
    todo_id!: number;

    @Column({
        type: 'enum',
        enum: TableOperation,
        enumName: 'table_operation'
    })
    action!: TableOperation;

    @CreateDateColumn({ type: 'timestamp' })
    changed_at!: Date;
}