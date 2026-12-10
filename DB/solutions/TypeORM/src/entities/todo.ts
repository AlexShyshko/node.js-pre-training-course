import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Check } from 'typeorm';
import { UserEntity } from './user';

export enum TodoStatus {
    ACTIVE = 'active',
    COMPLETED = 'completed',
}

@Entity('todos')
@Check('chk_todos_title_not_empty', 'LENGTH(TRIM(title)) > 0')
export class TodoEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'text' })
    title!: string;

    @Column({ type: 'text', default: '' })
    description!: string;

    @Index('idx_todos_status')
    @Column({
        type: 'enum',
        enum: TodoStatus,
        enumName: 'todo_status',
        default: TodoStatus.ACTIVE,
    })
    status!: TodoStatus;

    @CreateDateColumn({ type: 'timestamp' })
    created_at!: Date;

    @Column({ type: 'int' })
    user_id!: number;

    @ManyToOne(() => UserEntity, (user) => user.todos, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user!: UserEntity;
}