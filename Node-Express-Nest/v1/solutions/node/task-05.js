/**
 * task-05.js
 * Extend your Task 04 server by adding EventEmitter functionality,
 * logging, analytics, and new endpoints.
 *
 * Implement all TODOs below.
 */

const http = require('http');
const url = require('url');
const { EventEmitter } = require('events');
const { dh } = require('../../../../dye-hard/dye-hard.obf.js');

// ---------- Utilities ----------

function sendJson(res, status, body) {
    const data = JSON.stringify(body);
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end(data);
}

function parseIdFromPath(pathname) {
    const m = pathname.match(/^\/todos\/(\d+)$/);
    return m ? Number(m[1]) : null;
}

async function parseBody(req) {
    return new Promise((resolve, reject) => {
        let data = '';
        req.on('data', (chunk) => (data += chunk));
        req.on('end', () => {
            if (!data) return resolve({});
            try {
                const json = JSON.parse(data);
                resolve(json);
            } catch (e) {
                reject(new Error('Invalid JSON'));
            }
        });
        req.on('error', reject);
    });
}

function nowISO() {
    return new Date().toISOString();
}

// ---------- Analytics ----------

class AnalyticsTracker {
    constructor() {
        this.stats = {
            totalCreated: 0,
            totalUpdated: 0,
            totalDeleted: 0,
            totalViews: 0,
            errors: 0,
            dailyStats: {},
        };
    }
    _bumpDaily(field) {
        // TODO: implement daily stats tracking
        // - use YYYY-MM-DD date keys
        // - track created, updated, deleted, views per day
        const today = nowISO().slice(0, 10);
        if (!this.stats.dailyStats[today]) {
            this.stats.dailyStats[today] = {
                created: 0,
                updated: 0,
                deleted: 0,
                views: 0,
            };
        }
        this.stats.dailyStats[today][field] += 1;
    }
    trackCreated() {
        // TODO: implement tracking logic
        this.stats.totalCreated += 1;
        this._bumpDaily('created');
    }
    trackUpdated() {
        // TODO: implement tracking logic
        this.stats.totalUpdated += 1;
        this._bumpDaily('updated');
    }
    trackDeleted() {
        // TODO: implement tracking logic
        this.stats.totalDeleted += 1;
        this._bumpDaily('deleted');
    }
    trackViewed() {
        // TODO: implement tracking logic
        this.stats.totalViews += 1;
        this._bumpDaily('views');
    }
    trackError() {
        // TODO: implement tracking logic
        this.stats.errors += 1;
    }
    getStats() {
        // TODO: implement stats retrieval
        return {
            ...this.stats,
            dailyStats: structuredClone(this.stats.dailyStats),
        };
    }
}

// ---------- Console Logger ----------
class ConsoleLogger {
    todoCreated(data) {
        console.log(`📝 [${data.timestamp}] Created "${data.todo.title}" (ID: ${data.todo.id})`);
    }
    todoUpdated(data) {
        console.log(`✏️  [${data.timestamp}] Updated ID ${data.newTodo.id}; changed: ${data.changes.join(', ')}`);
    }
    todoDeleted(data) {
        console.log(`🗑️  [${data.timestamp}] Deleted "${data.todo.title}" (ID: ${data.todo.id})`);
    }
    todoViewed(data) {
        console.log(`👁️  [${data.timestamp}] Viewed ID ${data.todo.id}`);
    }
    todosListed(data) {
        console.log(`📃 [${data.timestamp}] Listed todos count=${data.count}`);
    }
    todoNotFound(data) {
        console.warn(`⚠️  [${data.timestamp}] Not found: id=${data.todoId} op=${data.operation}`);
    }
    validationError(data) {
        console.error(`❌ [${data.timestamp}] Validation error: ${data.errors.join(', ')}`);
    }
    serverError(data) {
        console.error(`💥 [${data.timestamp}] Server error in ${data.operation}: ${data.error && data.error.message}`);
    }
}

// ---------- Validation ----------
function validateTodoPayload(payload, isCreate = false) {
    const errors = [];
    const out = {};
    const { title, description, completed } = payload;

    if (isCreate && (title === undefined || title === null || title === '')) {
        errors.push('Todo title required for create operation');
    } else if (title !== undefined) {
        if (typeof title !== 'string') {
            errors.push('Todo title must be string');
        } else if (!title.trim()) {
            errors.push('Todo title can not be only whitespace');
        } else {
            out.title = title.trim();
        }
    }

    if (description !== undefined) {
        if (typeof description !== 'string') {
            errors.push('Todo description must be string');
        } else {
            out.description = description.trim();
        }
    }

    if (completed !== undefined) {
        if (typeof completed !== 'boolean') {
            errors.push('Todo completed must be boolean');
        } else {
            out.completed = completed;
        }
    }

    return { errors, values: out };
}

class TodoServer extends EventEmitter {
    constructor(port = 3000) {
        super();
        this.port = port;
        this.todos = [];
        this.nextId = 1;

        // TODO: initialize analytics tracker
        this.analytics = new AnalyticsTracker();
        // TODO: initialize logger
        this.logger = new ConsoleLogger();
        // TODO: initialize recent events list keeping last 100 events
        this.recentEvents = [];
        this.server = null;

        this._wireDefaultListeners();
    }

    _wireDefaultListeners() {
        const remember = (eventType) => (data) => {
            this.recentEvents.push({ eventType, timestamp: nowISO(), data });
            if (this.recentEvents.length > 100) this.recentEvents.shift();
        };
        // Remember all key events for /events
        [
            'todoCreated',
            'todoUpdated',
            'todoDeleted',
            'todoViewed',
            'todosListed',
            'todoNotFound',
            'validationError',
            'serverError',
        ].forEach((evt) => this.on(evt, remember(evt)));

        // Logging
        this.on('todoCreated', (d) => this.logger.todoCreated(d));
        this.on('todoUpdated', (d) => this.logger.todoUpdated(d));
        this.on('todoDeleted', (d) => this.logger.todoDeleted(d));
        this.on('todoViewed', (d) => this.logger.todoViewed(d));
        this.on('todosListed', (d) => this.logger.todosListed(d));
        this.on('todoNotFound', (d) => this.logger.todoNotFound(d));
        this.on('validationError', (d) => this.logger.validationError(d));
        this.on('serverError', (d) => this.logger.serverError(d));

        // Analytics
        this.on('todoCreated', () => this.analytics.trackCreated());
        this.on('todoUpdated', () => this.analytics.trackUpdated());
        this.on('todoDeleted', () => this.analytics.trackDeleted());
        this.on('todoViewed', () => this.analytics.trackViewed());
        this.on('validationError', () => this.analytics.trackError());
        this.on('serverError', () => this.analytics.trackError());
    }

    /**
     * Start the server
     */
    async start() {
        // TODO: create HTTP server and bind request handler
        // TODO: listen on this.port
        return new Promise((resolve, reject) => {
            this.server = http.createServer((req, res) => {
                this._handleRequest(req, res);
            });

            this.server.on('error', (error) => {
                this.emit('serverError', {
                    timestamp: nowISO(),
                    operation: 'start',
                    error: error,
                });
                reject(error);
            });

            this.server.listen(this.port, () => {
                const host = this.server.address().address === '::' || this.server.address().address === '0.0.0.0' ? 'localhost' : this.server.address().address;
                dh.log(`Server is running at http://${host}:${this.server.address().port}`, dh.BRIGHT_COLORS.green_bright);
                resolve();
            });
        });
    }

    /**
     * Stop the server
     */
    async stop() {
        // TODO: stop the HTTP server if running
        return new Promise((resolve, reject) => {
            if (!this.server) {
                const noServer = 'No running server to stop';
                dh.log(noServer, dh.BRIGHT_COLORS.red_bright);
                reject(new Error(noServer));
                return;
            }

            this.server.close((error) => {
                if (error) {
                    reject(error);
                    return;
                }
                this.server = null;
                resolve();
            });
        });
    }

    /**
     * Handle incoming requests
     */
    async _handleRequest(req, res) {
        // TODO: implement CORS preflight handling
        // TODO: implement routes:
        // - /todos (GET, POST)
        // - /todos/:id (GET, PUT, DELETE)
        // - /analytics (GET)
        // - /events (GET)
        // TODO: emit events for CRUD, errors, validation, etc.
        // TODO: send JSON responses with proper status codes
        try {
            const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
            const pathname = parsedUrl.pathname;
            const query = Object.fromEntries(parsedUrl.searchParams);
            const method = req.method;
            let pathParamsId;

            switch (method) {
                case 'OPTIONS':
                    this.handleCORS(req, res);
                    return;
                case 'GET':
                    if (pathname.includes('todos')) {
                        pathParamsId = parseIdFromPath(pathname);
                        if (pathParamsId) {
                            await this.getTodoById(req, res, pathParamsId);
                        } else {
                            await this.getAllTodos(req, res, query);
                        }
                    } else if (pathname.includes('analytics')) {
                        sendJson(res, 200, {
                            success: true,
                            data: this.analytics.getStats(),
                        });
                    } else if (pathname.includes('events')) {
                        sendJson(res, 200, {
                            success: true,
                            count: this.recentEvents.length,
                            data: [...this.recentEvents],
                        });
                    }
                    return;
                case 'POST':
                    await this.createTodo(req, res);
                    return;
                case 'PUT':
                    pathParamsId = parseIdFromPath(pathname);
                    await this.updateTodo(req, res, pathParamsId);
                    return;
                case 'DELETE':
                    pathParamsId = parseIdFromPath(pathname);
                    await this.deleteTodo(req, res, pathParamsId);
                    return;
                default:
                    this.emit('validationError', {
                        timestamp: nowISO(),
                        operation: method,
                        errors: ['Unsuportd method ' + method],
                    });
                    sendJson(res, 404, {
                        success: false,
                        error: 'Unsuportd method ' + method,
                    });
                    return;
            }

        } catch (error) {
            this.emit('serverError', {
                timestamp: nowISO(),
                operation: `${req.method.toUpperCase()} ${req.url}`,
                error,
            });
            sendJson(res, 500, {
                success: false,
                error: 'Internal server error',
            });
        }
    }

    async getAllTodos(req, res, query) {
        const operation = 'listTodos';
        let result = [];

        for (const todo of this.todos) {
            const unsupportedQueryParams = [];
            let queryError = false;
            const queryParameters = Object.entries(query);
            if (queryParameters.length === 0) {
                result = this.todos;
            } else {
                Object.entries(query).forEach(([queryKey, queryValue]) => {
                    if (!Object.hasOwn(todo, queryKey)) {
                        queryError = true;
                        unsupportedQueryParams.push(queryKey);
                    } else if (String(todo[queryKey]).includes(queryValue)) {
                        result.push(todo);
                    }
                });
            }

            if (queryError) {
                this.emit('validationError', {
                    timestamp: nowISO(),
                    operation,
                    errors: unsupportedQueryParams,
                });
                sendJson(res, 400, {
                    success: false,
                    error: 'Unsupported query parameters: ' + unsupportedQueryParams.join(', '),
                });
                return;
            };
        }

        this.emit('todosListed', {
            timestamp: nowISO(),
            count: result.length,
        });

        sendJson(res, 200, {
            success: true,
            count: result.length,
            data: result,
        });
    }

    async getTodoById(req, res, Id) {
        const operation = 'getTodoById';
        const numId = Number(Id);
        if (!Number.isInteger(numId)) {
            this.emit('validationError', {
                timestamp: nowISO(),
                operation,
                errors: ['Invalid ID format: ' + Id],
            });

            sendJson(res, 400, {
                success: false,
                error: 'Invalid ID format: ' + Id,
            });
            return;
        }

        const todo = this.findTodoById(Id);

        if (todo) {
            this.emit('todoViewed', {
                todo: todo,
                timestamp: nowISO(),
                operation,
            });
            sendJson(res, 200, {
                success: true,
                count: 1,
                data: todo,
            });
        } else {
            this.emit('todoNotFound', {
                timestamp: nowISO(),
                todoId: Id,
                operation,
            });
            sendJson(res, 404, {
                success: false,
                error: 'Todo with ID ' + Id + ' not found',
            });
        }
    }

    async createTodo(req, res) {
        const operation = 'createTodo';
        let body;
        try {
            body = await parseBody(req);
        } catch (error) {
            const errors = [error.message];
            this.emit('validationError', {
                timestamp: nowISO(),
                operation,
                errors,
            });
            sendJson(res, 400, { success: false, errors });
            return;
        }
        
        const { errors, values } = validateTodoPayload(body, true);
        if (errors.length > 0) {
            this.emit('validationError', {
                timestamp: nowISO(),
                operation,
                errors,
            });
            sendJson(res, 400, { success: false, errors });
            return;
        }

        const createdAt = nowISO();
        const newTodo = {
            id: this.generateNextId(),
            title: values.title.trim(),
            description: values.description && values.description.trim() ? values.description.trim() : '',
            completed: values.completed ?? false,
            createdAt: createdAt,
            updatedAt: createdAt,
        };
        this.todos.push(newTodo);
        this.emit('todoCreated', { timestamp: createdAt, todo: newTodo });
        sendJson(res, 201, {
            success: true,
            data: newTodo,
        });
    }

    async updateTodo(req, res, Id) {
        const operation = 'updateTodo';
        if (!Id) {
            this.emit('validationError', {
                timestamp: nowISO(),
                operation,
                errors: ['No ID parameter'],
            });
            sendJson(res, 400, {
                success: false,
                error: 'No ID parameter',
            });
            return;
        }

        const todo = this.findTodoById(Id);
        const todoIndex = this.findTodoIndexById(Id);

        if (!todo) {
            this.emit('todoNotFound', {
                timestamp: nowISO(),
                todoId: Id,
                operation,
            });
            sendJson(res, 404, {
                success: false,
                error: 'Todo with ID ' + Id + ' not found',
            });
            return;
        }

        let body;
        try {
            body = await parseBody(req);
        } catch (error) {
            this.emit('validationError', {
                timestamp: nowISO(),
                operation,
                errors: [error],
            });
            sendJson(res, 400, {
                success: false,
                error: error.message
            });
            return;
        }
        const validation = validateTodoPayload(body, false);

        if (validation.errors.length !== 0) {
            this.emit('validationError', {
                timestamp: nowISO(),
                operation,
                errors: validation.errors,
            });
            return sendJson(res, 400, {
                success: false,
                error: validation.errors.join('. ')
            });
        }

        const updatedTodo = {...todo};
        const changes = [];
        if (validation.values.title !== undefined && validation.values.title !== todo.title) {
            updatedTodo.title = validation.values.title;
            changes.push('title');
        }
        if (validation.values.description !== undefined && validation.values.description !== todo.description) {
            updatedTodo.description = validation.values.description;
            changes.push('description');
        }
        if (validation.values.completed !== undefined && validation.values.completed !== todo.completed) {
            updatedTodo.completed = validation.values.completed;
            changes.push('completed');
        }
        updatedTodo.updatedAt = nowISO();
        this.todos[todoIndex] = updatedTodo;
        this.emit('todoUpdated', {
            timestamp: nowISO(),
            oldTodo: todo,
            newTodo: updatedTodo,
            changes,
        });
        sendJson(res, 200, {
            success: true,
            count: 1,
            data: updatedTodo,
        });
    }

    async deleteTodo(req, res, Id) {
        const operation = 'deleteTodo';
        if (!Id) {
            this.emit('validationError', {
                timestamp: nowISO(),
                operation,
                errors: ['No ID parameter'],
            });
            sendJson(res, 400, {
                success: false,
                error: 'No ID parameter',
            });
            return;
        }

        const todoIndex = this.findTodoIndexById(Id);

        if (todoIndex === -1) {
            this.emit('todoNotFound', {
                timestamp: nowISO(),
                todoId: Id,
                operation,
            });
            sendJson(res, 404, {
                success: false,
                error: 'Todo with ID ' + Id + ' not found',
            });
            return;
        }

        const [deletedTodo] = this.todos.splice(todoIndex, 1);
        this.emit('todoDeleted', {
            timestamp: nowISO(),
            todo: deletedTodo,
        });
        sendJson(res, 200, {
            success: true,
            message: 'Todo with ID ' + Id + ' is deleted'
        });
    }

    handleCORS(req, res) {
        sendJson(res, 204, null);
    }

    findTodoById(id) {
        const numId = Number(id);
        if (!Number.isInteger(numId)) {
            return null;
        }
        const todoIndex = this.findTodoIndexById(id);
        return todoIndex !== -1 ? this.todos[todoIndex] : null;
    }

    findTodoIndexById(id) {
        const numId = Number(id);
        if (!Number.isInteger(numId)) {
            return -1;
        }
        return this.todos.findIndex((todo) => todo.id === numId);
    }

    generateNextId() {
        return this.nextId++;
    }
}

module.exports = { TodoServer, validateTodoPayload };

// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/node/task-05.js

// Run tests (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/node/task-05-test.js