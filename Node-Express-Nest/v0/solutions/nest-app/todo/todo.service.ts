import { Injectable, NotFoundException } from "@nestjs/common";
export interface Todo {
    id: number;
    title: string;
    completed: boolean;
}

export interface SearchTodoQuery {
    id?: string | number;
    title?: string;
    completed?: string | boolean;
}

@Injectable()
export class TodoService {
    // TODO: implement methods for managing todos
    private mockList: Todo[] = [{ id: 1, title: "Buy milk", completed: false }];

    getAll(): Todo[] {
        return this.mockList;
    }

    add(title: string): Todo {
        const lastTodo = this.mockList[this.mockList.length - 1];
        const newTodo = {id: lastTodo.id + 1, title: title, completed: false};
        this.mockList.push(newTodo);
        return newTodo;
    }

    get(id: number): Todo {
        const todo = this.mockList.find((item) => item.id === id);
        if (!todo) {
            throw new NotFoundException(`Todo ${id} not found`);
        } else {
            return todo;
        }
    }

    markAsCompleted(id: number): Todo {
        const todo = this.get(id);
        todo.completed = true;
        return todo;
    }

    search(query: SearchTodoQuery = {}): Todo[] {
        return this.mockList.filter((todo) => {
            if (query.id !== undefined && todo.id !== Number(query.id)) {
                return false;
            }
            if (query.title && !todo.title.toLowerCase().includes(query.title.toLowerCase())) {
                return false;
            }
            if (query.completed !== undefined && String(todo.completed) !== String(query.completed)) {
                return false;
            }
            return true;
        });
    }

}
