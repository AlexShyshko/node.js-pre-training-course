import { Controller, Get, Post, Patch, Body, Param, Query } from "@nestjs/common";
import { TodoService } from "./todo.service";
import { SearchTodoQuery } from './todo.service';

@Controller("todos")
export class TodoController {
    constructor(private readonly todoService: TodoService) {}

    @Get()
    getAll() {
        // TODO: implement
        return this.todoService.getAll();
    }

    @Post()
    create(@Body() body: {title: string}) {
        // TODO: implement
        return this.todoService.add(body.title);
    }

    @Patch(":id/complete")
    markAsCompleted(@Param("id") id: string) {
        return this.todoService.markAsCompleted(Number(id));
    }

    @Get("search")
    search(@Query() query: SearchTodoQuery) {
        return this.todoService.search(query);
    }

    @Get(":id")
    getById(@Param("id") id: string) {
        // TODO: implement
        return this.todoService.get(Number(id));
    }
}