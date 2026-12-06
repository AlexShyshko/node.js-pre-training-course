const http = require('http');
const url = require('url');
const { dh } = require('../../../../dye-hard/dye-hard.obf.js');

/**
 * Todo REST API Server
 * Built with Node.js built-in HTTP module
 * Supports full CRUD operations with in-memory storage
 */

/**
 * Parse JSON request body from HTTP request
 * @param {IncomingMessage} req - HTTP request object
 * @returns {Promise<Object>} Parsed JSON data
 */
function parseBody(req) {
    // TODO: Implement async JSON body parsing
    // 1. Create promise to handle async data streaming
    // 2. Listen for 'data' events to collect chunks
    // 3. Listen for 'end' event to parse complete body
    // 4. Handle JSON parsing errors gracefully
    // 5. Return empty object if no body provided

    return new Promise((resolve, reject) => {
        let body = '';

        // Implementation goes here
        // console.log('Body parsing not implemented yet');
        req.on('data', (chunk) => {
            body += chunk.toString();
        });

        req.on('end', () => {
            if (!body.trim()) {
                resolve({});
                return;
            }

            try {
                const parsed = JSON.parse(body);
                resolve(parsed);
            } catch (error) {
                reject(error);
            }
        });
    });
}

/**
 * Extract path parameters from URL pattern
 * @param {string} pattern - URL pattern like '/todos/:id'
 * @param {string} path - Actual path like '/todos/123'
 * @returns {Object} Extracted parameters like { id: '123' }
 */
function parsePathParams(pattern, path) {
    // TODO: Implement path parameter extraction
    // 1. Split pattern and path by '/'
    // 2. Find segments that start with ':'
    // 3. Extract corresponding values from path
    // 4. Return object with parameter names and values
    // 5. Handle edge cases (no params, mismatched segments)

    const params = {};

    // Implementation goes here
    // console.log("Path params parsing not implemented yet");
    const trimmedPath = path.replace(/\/+$/g, '');

    const splitPattern = pattern.split('/');
    const splitPath = trimmedPath.split('/');

    splitPattern.forEach((patternSegment, index) => {
        if (patternSegment.startsWith(':') && splitPath[index]) {
            params[patternSegment.slice(1)] = splitPath[index];
        }
    });

    return params;
}

/**
 * Send consistent JSON response
 * @param {ServerResponse} res - HTTP response object
 * @param {number} statusCode - HTTP status code
 * @param {Object} data - Response data
 */
function sendResponse(res, statusCode, data) {
    // TODO: Implement consistent response sending
    // 1. Set proper HTTP status code
    // 2. Set Content-Type to application/json
    // 3. Add CORS headers for browser compatibility
    // 4. Convert data to JSON string
    // 5. Send response and end connection

    // Headers to set:
    // - Content-Type: application/json
    // - Access-Control-Allow-Origin: *
    // - Access-Control-Allow-Methods: GET, POST, PUT, DELETE
    // - Access-Control-Allow-Headers: Content-Type

    // console.log('Response sending not implemented yet');
    const allowedHeaders = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    }
    const stringifiedData = data ? JSON.stringify(data) : undefined;
    res.writeHead(statusCode, allowedHeaders);
    res.end(stringifiedData);
}

/**
 * Validate todo data according to business rules
 * @param {Object} todoData - Todo data to validate
 * @param {boolean} isUpdate - Whether this is an update operation
 * @returns {Object} Validation result with errors array
 */
function validateTodo(todoData, isUpdate = false) {
    // TODO: Implement todo data validation
    // 1. Check title requirements (required, string, 1-100 chars, not whitespace-only)
    // 2. Check description (optional, string, max 500 chars)
    // 3. Check completed (optional, boolean only)
    // 4. Return validation result with errors array
    // 5. Handle update vs create validation differences

    let isValid = true;
    const errors = [];
    const {title, description, completed} = todoData;

    // Title validation
    // - Required for create, optional for update
    // - Must be string
    // - 1-100 characters
    // - Cannot be only whitespace
    if (!isUpdate && !title) {
        isValid = false;
        errors.push('Todo title required for create operation');
    }
    if (title && typeof title !== 'string') {
        isValid = false;
        errors.push('Todo title must be string');
    }
    if (title && title.length > 100) {
        isValid = false;
        errors.push('Todo title must contain 1-100 characters');
    }
    if (title && !title.trim()) {
        isValid = false;
        errors.push('Todo title can not be only whitespace');
    }
    // Description validation
    // - Optional field
    // - Must be string if provided
    // - Max 500 characters
    if (description && typeof description !== 'string') {
        isValid = false;
        errors.push('Todo description must be string');
    }
    if (description && description.length > 500) {
        isValid = false;
        errors.push('Todo description must contain 1-500 characters');
    }
    if (description && !description.trim()) {
        isValid = false;
        errors.push('Todo description can not be only whitespace');
    }
    // Completed validation
    // - Optional field
    // - Must be boolean if provided
    if (completed && typeof completed !== 'boolean') {
        isValid = false;
        errors.push('Todo completed must be boolean');
    }
    // console.log('Todo validation not implemented yet');
    return { isValid, errors };
}

/**
 * TodoServer Class - Main HTTP server for Todo API
 */
class TodoServer {
    constructor(port = 3000) {
        // TODO: Initialize server properties
        // 1. Set port number
        // 2. Initialize empty todos array
        // 3. Set nextId counter for new todos
        // 4. Initialize with sample data

        this.port = port;
        this.todos = [];
        this.nextId = 1;

        // Sample todos for testing
        this.initializeSampleData();
    }

    /**
     * Initialize server with sample todo data
     */
    initializeSampleData() {
        // TODO: Add sample todos for testing
        // 1. Create 2-3 sample todos with proper structure
        // 2. Include variety: completed/incomplete, different dates
        // 3. Set proper id sequence for new todos

        const sampleTodos = [
            // Add sample todos here
            {
                title: 'Feed ravens',
                description: 'Buy bread and visit the park.',
                completed: true,
                createdAt: new Date('2026-11-20T09:15:00.000Z'),
                updatedAt: new Date('2026-11-22T14:30:00.000Z'),
            },
            {
                title: 'Play violin',
                description: 'Punish my neighbours.',
                completed: false,
                createdAt: new Date('2026-11-24T11:00:00.000Z'),
                updatedAt: new Date('2026-11-25T16:45:00.000Z'),
            },
            {
                title: 'Exchange false notes',
                description: 'Just improve your family budget',
                completed: false,
                createdAt: new Date('2026-11-28T10:00:00.000Z'),
                updatedAt: new Date('2026-11-28T10:00:00.000Z'),
            },
        ];

        sampleTodos.forEach((todo) => {
            this.todos.push({ id: this.generateNextId(), ...todo });
        });
        // console.log('Sample data initialization not implemented yet');
    }

    /**
     * Start the HTTP server
     */
    start() {
        // TODO: Create and start HTTP server
        // 1. Create HTTP server with request handler
        // 2. Listen on specified port
        // 3. Log server startup message
        // 4. Handle server errors

        const server = http.createServer((req, res) => {
            this.handleRequest(req, res);
        });

        server.on('error', (error) => {
            dh.log(error.message, dh.BRIGHT_COLORS.red_bright);
        });

        server.listen(this.port, () => {
            const host = server.address().address === '::' || server.address().address === '0.0.0.0' ? 'localhost' : server.address().address;
            dh.log(`Server is running at http://${host}:${server.address().port}`, dh.BRIGHT_COLORS.green_bright);
        });

        // console.log('Server start not implemented yet');
    }

    /**
     * Main request handler - routes requests to appropriate methods
     * @param {IncomingMessage} req - HTTP request
     * @param {ServerResponse} res - HTTP response
     */
    async handleRequest(req, res) {
        // TODO: Implement main request routing
        // 1. Parse URL and extract pathname, query
        // 2. Route based on HTTP method and path pattern
        // 3. Handle CORS preflight requests (OPTIONS)
        // 4. Call appropriate handler method
        // 5. Handle unknown routes with 404

        try {
            const parsedUrl = url.parse(req.url, true);
            const { pathname, query } = parsedUrl;
            const method = req.method;
            let pathParams;
            // console.log(`${method} ${pathname} - Request handling not implemented yet`);
            switch (method) {
                case 'OPTIONS':
                    this.handleCORS(req, res);
                    return;
                case 'GET':
                    pathParams = parsePathParams('/todos/:id', pathname);
                    if (Object.keys(pathParams).length > 0) {
                        this.getTodoById(req, res, pathParams);
                    } else {
                        this.getAllTodos(req, res, query);
                    }
                    return;
                case 'POST':
                    this.createTodo(req, res);
                    return;
                case 'PUT':
                    pathParams = parsePathParams('/todos/:id', pathname);
                    this.updateTodo(req, res, pathParams);
                    return;
                case 'DELETE':
                    pathParams = parsePathParams('/todos/:id', pathname);
                    this.deleteTodo(req, res, pathParams);
                    return;
                default:
                    sendResponse(res, 404, {
                        success: false,
                        error: 'Unsuportd method ' + method,
                    });
                    return;
            }

            // Route to appropriate handler based on method and path
            // GET /todos -> getAllTodos
            // GET /todos/:id -> getTodoById
            // POST /todos -> createTodo
            // PUT /todos/:id -> updateTodo
            // DELETE /todos/:id -> deleteTodo
            // OPTIONS -> handleCORS

            // sendResponse(res, 501, {
            //     success: false,
            //     error: 'Request handling not implemented yet',
            // });
        } catch (error) {
            console.error('Request handling error:', error);
            sendResponse(res, 500, {
                success: false,
                error: 'Internal server error',
            });
        }
    }

    /**
     * Handle GET /todos - Get all todos with optional filtering
     * @param {IncomingMessage} req - HTTP request
     * @param {ServerResponse} res - HTTP response
     * @param {Object} query - URL query parameters
     */
    async getAllTodos(req, res, query) {
        // TODO: Implement get all todos with filtering
        // 1. Get all todos from storage
        // 2. Apply completed filter if provided in query
        // 3. Return success response with data and count
        // 4. Handle query parameter validation

        // console.log('Get all todos not implemented yet');
        // sendResponse(res, 501, {
        //     success: false,
        //     error: 'Get all todos not implemented yet',
        // });

        const result = [];

        for (const todo of this.todos) {
            const unsupportedQueryParams = [];
            let queryError = false;
            Object.entries(query).forEach(([queryKey, queryValue]) => {
                if (!Object.hasOwn(todo, queryKey)) {
                    queryError = true;
                    unsupportedQueryParams.push(queryKey);
                } else if (String(todo[queryKey]).includes(queryValue)) {
                    result.push(todo);
                }
            });

            if (queryError) {
                sendResponse(res, 400, {
                    success: false,
                    error: 'Unsupported query parameters: ' + unsupportedQueryParams.join(', '),
                });
                return;
            };
        }

        sendResponse(res, 200, {
            success: true,
            count: result.length,
            data: result,
        });
    }

    /**
     * Handle GET /todos/:id - Get specific todo by ID
     * @param {IncomingMessage} req - HTTP request
     * @param {ServerResponse} res - HTTP response
     * @param {Object} params - Path parameters
     */
    async getTodoById(req, res, params) {
        // TODO: Implement get todo by ID
        // 1. Extract ID from path parameters
        // 2. Find todo in storage
        // 3. Return 404 if not found
        // 4. Return success response with todo data
        // 5. Handle invalid ID format
        const numId = Number(params.id);
        if (!Number.isInteger(numId)) {
            sendResponse(res, 400, {
                success: false,
                error: 'Invalid ID format: ' + params.id,
            });
            return;
        }

        const todo = this.findTodoById(params.id);

        if (todo) {
            sendResponse(res, 200, {
                success: true,
                count: 1,
                data: todo,
            });
        } else {
            sendResponse(res, 404, {
                success: false,
                error: 'Todo with ID ' + params.id + ' not found',
            });
        }

        // console.log('Get todo by ID not implemented yet');
        // sendResponse(res, 501, {
        //     success: false,
        //     error: 'Get todo by ID not implemented yet',
        // });
    }

    /**
     * Handle POST /todos - Create new todo
     * @param {IncomingMessage} req - HTTP request
     * @param {ServerResponse} res - HTTP response
     */
    async createTodo(req, res) {
        // TODO: Implement create new todo
        // 1. Parse request body
        // 2. Validate todo data
        // 3. Create new todo with generated ID and timestamps
        // 4. Add to storage
        // 5. Return 201 with created todo
        // 6. Handle validation errors

        let body;
        try {
            body = await parseBody(req);
        } catch (error) {
            sendResponse(res, 400, {
                success: false,
                error: error.message
            });
            return;
        }
        
        const validation = validateTodo(body, false);
        if (!validation.isValid) {
            return sendResponse(res, 400, {
                success: false,
                error: validation.errors.join('. ')
            });
        }

        const createdAt = new Date();
        const newTodo = {
            id: this.generateNextId(),
            title: body.title.trim(),
            description: body.description && body.description.trim() ? body.description.trim() : '',
            completed: body.completed ?? false,
            createdAt: createdAt,
            updatedAt: createdAt,
        };
        this.todos.push(newTodo);
        sendResponse(res, 201, {
            success: true,
            count: 1,
            data: newTodo,
        });
        // console.log('Create todo not implemented yet');
        // sendResponse(res, 501, {
        //     success: false,
        //     error: 'Create todo not implemented yet',
        // });
    }

    /**
     * Handle PUT /todos/:id - Update existing todo
     * @param {IncomingMessage} req - HTTP request
     * @param {ServerResponse} res - HTTP response
     * @param {Object} params - Path parameters
     */
    async updateTodo(req, res, params) {
        // TODO: Implement update existing todo
        // 1. Extract ID from path parameters
        // 2. Find existing todo
        // 3. Parse request body
        // 4. Validate update data
        // 5. Merge changes with existing todo
        // 6. Update timestamp
        // 7. Return updated todo
        // 8. Handle not found and validation errors

        if (!params.id) {
            sendResponse(res, 400, {
                success: false,
                error: 'No ID parameter',
            });
            return;
        }

        const todo = this.findTodoById(params.id);
        const todoIndex = this.findTodoIndexById(params.id);

        if (!todo) {
            sendResponse(res, 404, {
                success: false,
                error: 'Todo with ID ' + params.id + ' not found',
            });
            return;
        }

        let body;
        try {
            body = await parseBody(req);
        } catch (error) {
            sendResponse(res, 400, {
                success: false,
                error: error.message
            });
            return;
        }
        const validation = validateTodo(body, true);

        if (!validation.isValid) {
            return sendResponse(res, 400, {
                success: false,
                error: validation.errors.join('. ')
            });
        }

        const updatedTodo = {...todo};
        updatedTodo.title = body.title ? body.title.trim() : updatedTodo.title;
        updatedTodo.description = body.description ? body.description.trim() : updatedTodo.description;
        updatedTodo.completed = body.completed ?? updatedTodo.completed;
        updatedTodo.updatedAt = new Date();
        this.todos[todoIndex] = updatedTodo;
        sendResponse(res, 200, {
            success: true,
            count: 1,
            data: updatedTodo,
        });
        // console.log('Update todo not implemented yet');
        // sendResponse(res, 501, {
        //     success: false,
        //     error: 'Update todo not implemented yet',
        // });
    }

    /**
     * Handle DELETE /todos/:id - Delete todo
     * @param {IncomingMessage} req - HTTP request
     * @param {ServerResponse} res - HTTP response
     * @param {Object} params - Path parameters
     */
    async deleteTodo(req, res, params) {
        // TODO: Implement delete todo
        // 1. Extract ID from path parameters
        // 2. Find todo index in storage
        // 3. Return 404 if not found
        // 4. Remove from storage
        // 5. Return success message
        // 6. Handle invalid ID format

        if (!params.id) {
            sendResponse(res, 400, {
                success: false,
                error: 'No ID parameter',
            });
            return;
        }

        const todoIndex = this.findTodoIndexById(params.id);

        if (todoIndex === -1) {
            sendResponse(res, 404, {
                success: false,
                error: 'Todo with ID ' + params.id + ' not found',
            });
            return;
        }

        this.todos.splice(todoIndex, 1);
        sendResponse(res, 200, {
            success: true,
            message: 'Todo with ID ' + params.id + ' is deleted'
        });
        // console.log('Delete todo not implemented yet');
        // sendResponse(res, 501, {
        //     success: false,
        //     error: 'Delete todo not implemented yet',
        // });
    }

    /**
     * Handle CORS preflight requests
     * @param {IncomingMessage} req - HTTP request
     * @param {ServerResponse} res - HTTP response
     */
    handleCORS(req, res) {
        // TODO: Implement CORS preflight handling
        // 1. Set CORS headers
        // 2. Return 204 No Content
        // 3. Handle preflight request properly

        // console.log('CORS handling not implemented yet');
        sendResponse(res, 204, {});
    }

    /**
     * Find todo by ID in storage
     * @param {number|string} id - Todo ID
     * @returns {Object|null} Found todo or null
     */
    findTodoById(id) {
        // TODO: Implement find todo by ID
        // 1. Convert ID to number
        // 2. Search in todos array
        // 3. Return found todo or null
        // 4. Handle invalid ID format

        // const numId = parseInt(id, 10);
        const numId = Number(id);
        if (!Number.isInteger(numId)) {
            return null;
        }
        const todoIndex = this.findTodoIndexById(id);
        return todoIndex !== -1 ? this.todos[todoIndex] : null;
    }

    /**
     * Find todo index by ID in storage
     * @param {number|string} id - Todo ID
     * @returns {number} Todo index or -1 if not found
     */
    findTodoIndexById(id) {
        // TODO: Implement find todo index by ID
        // 1. Convert ID to number
        // 2. Find index in todos array
        // 3. Return index or -1 if not found

        // const numId = parseInt(id, 10);
        const numId = Number(id);
        if (!Number.isInteger(numId)) {
            return -1;
        }
        return this.todos.findIndex((todo) => todo.id === numId);
    }

    /**
     * Generate next available ID
     * @returns {number} Next ID
     */
    generateNextId() {
        // TODO: Implement ID generation
        // 1. Return current nextId
        // 2. Increment nextId for next use
        // 3. Handle edge cases

        return this.nextId++;
    }
}

// Export the TodoServer class
module.exports = TodoServer;

// Example usage (for testing):
const isReadyToTest = false;

if (isReadyToTest) {
    // Start server for testing
    const server = new TodoServer(3000);
    server.start();

    console.log('🚀 Todo Server starting...');
    console.log('📝 Replace TODO comments with implementation');
    console.log('🧪 Run task-04-test.js to verify functionality');
}

// If this file is run directly, start the server
if (require.main === module) {
    const server = new TodoServer(3000);
    server.start();
}

// Run app (FROM ROOT OF 'Pre-Internship ToDo Course' REPOSITORY!):
// node Node-Express-Nest/v1/solutions/node/task-04.js

// Run tests (FROM ROOT OF 'Pre-Internship ToDo Course' REPOSITORY!):
// node Node-Express-Nest/v1/solutions/node/task-04-test.js