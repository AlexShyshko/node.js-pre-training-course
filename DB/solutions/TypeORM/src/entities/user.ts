import { Check, Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { TodoEntity } from './todo';

@Entity('users')
@Check('chk_users_name_not_empty', 'LENGTH(TRIM(name)) > 0')
@Check('chk_users_email_not_empty', 'LENGTH(TRIM(email)) > 0')
export class UserEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: 'text' })
    name!: string;

    @Column({ type: 'varchar', length: 254, unique: true })
    email!: string;

    @CreateDateColumn({ type: 'timestamp' })
    created_at!: Date;

    @OneToMany(() => TodoEntity, (todo) => todo.user)
    todos!: TodoEntity[];
}
