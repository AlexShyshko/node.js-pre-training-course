// Just reused a slightly adapted tests for Node task 4
// Changes Made:
// * Replaced `TodoServer` instantiation and raw `http.createServer` with `await app.start(3000)` and `await app.stop()`.
// * Fixed `makeRequest` so passing a raw string (`"invalid json"`) doesn't get double-encoded by `JSON.stringify(data)`.
// * Expanded `testValidationAndErrorHandling()` to explicitly verify all 5 validation messages from your `validateTodoMiddleware`.
// * Removed `testCORSHeaders()` since CORS middleware was skipped in `task-04.js`.

import http from 'node:http';
import { pathToFileURL } from 'node:url';
import app from './app/app-todo.js';

class TodoServerTester {
    constructor() {
        this.testResults = [];
        this.port = 3000;
        this.baseUrl = `http://localhost:${this.port}`;
    }

    /**
     * Run a single test case
     */
    async runTest(name, testFunction) {
        try {
            console.log(`🧪 Running: ${name}`);
            await testFunction();
            console.log(`✅ Passed: ${name}`);
            this.testResults.push({ name, status: 'PASS' });
        } catch (error) {
            console.log(`❌ Failed: ${name} - ${error.message}`);
            this.testResults.push({ name, status: 'FAIL', error: error.message });
        }
    }

    /**
     * Setup test environment
     */
    async setupTestEnvironment() {
        await app.start(this.port);
        console.log(`Test server started on port ${this.port}`);
    }

    /**
     * Cleanup test environment
     */
    async cleanupTestEnvironment() {
        await app.stop();
    }

    /**
     * Make HTTP request to test server
     */
    async makeRequest(method, path, data = null) {
        return new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: this.port,
                path: path,
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
            };

            const req = http.request(options, (res) => {
                let body = '';

                res.on('data', (chunk) => {
                    body += chunk;
                });

                res.on('end', () => {
                    try {
                        const parsedBody = body ? JSON.parse(body) : {};
                        resolve({
                            statusCode: res.statusCode,
                            headers: res.headers,
                            body: parsedBody,
                        });
                    } catch (error) {
                        resolve({
                            statusCode: res.statusCode,
                            headers: res.headers,
                            body: body,
                        });
                    }
                });
            });

            req.on('error', (error) => {
                reject(error);
            });

            if (data) {
                req.write(typeof data === 'string' ? data : JSON.stringify(data));
            }

            req.end();
        });
    }

    /**
     * Test: Server should start and respond
     */
    async testServerBasics() {
        const response = await this.makeRequest('GET', '/todos');

        if (response.statusCode < 200 || response.statusCode >= 300) {
            throw new Error(`Server should respond with success status, got ${response.statusCode}`);
        }

        if (!response.headers['content-type']?.includes('application/json')) {
            throw new Error('Response should have Content-Type: application/json');
        }
    }

    /**
     * Test: GET /todos should return all todos
     */
    async testGetAllTodos() {
        const response = await this.makeRequest('GET', '/todos');

        if (response.statusCode !== 200) {
            throw new Error(`GET /todos should return 200, got ${response.statusCode}`);
        }

        if (!response.body.success) {
            throw new Error('Response should have success: true');
        }

        if (!Array.isArray(response.body.data)) {
            throw new Error('Response should have data array');
        }

        if (typeof response.body.count !== 'number') {
            throw new Error('Response should have count number');
        }
    }

    /**
     * Test: POST /todos should create new todo
     */
    async testCreateTodo() {
        const newTodo = {
            title: 'Test Todo',
            description: 'This is a test todo',
        };

        const response = await this.makeRequest('POST', '/todos', newTodo);

        if (response.statusCode !== 201) {
            throw new Error(`POST /todos should return 201, got ${response.statusCode}`);
        }

        if (!response.body.success) {
            throw new Error('Response should have success: true');
        }

        if (!response.body.data) {
            throw new Error('Response should have data object');
        }

        const todo = response.body.data;
        if (!todo.id || !todo.title || !todo.createdAt || !todo.updatedAt) {
            throw new Error('Created todo should have id, title, createdAt, updatedAt');
        }

        if (todo.completed !== false) {
            throw new Error('New todo should have completed: false by default');
        }
    }

    /**
     * Test: GET /todos/:id should return specific todo
     */
    async testGetTodoById() {
        const newTodo = {
            title: 'Test Todo for Get by ID',
            description: 'Test description',
        };

        const createResponse = await this.makeRequest('POST', '/todos', newTodo);
        const todoId = createResponse.body.data?.id;
        if (!todoId) {
            throw new Error("Cannot test GET by ID - POST didn't return valid todo with ID");
        }

        const response = await this.makeRequest('GET', `/todos/${todoId}`);

        if (response.statusCode !== 200) {
            throw new Error(`GET /todos/:id should return 200, got ${response.statusCode}`);
        }

        if (!response.body.success) {
            throw new Error('Response should have success: true');
        }

        if (!response.body.data || response.body.data.id !== todoId) {
            throw new Error('Response should return the correct todo');
        }
    }

    /**
     * Test: PUT /todos/:id should update todo
     */
    async testUpdateTodo() {
        const newTodo = {
            title: 'Test Todo for Update',
            description: 'Original description',
        };

        const createResponse = await this.makeRequest('POST', '/todos', newTodo);
        const todoId = createResponse.body.data?.id;
        if (!todoId) {
            throw new Error("Cannot test PUT - POST didn't return valid todo with ID");
        }

        const updateData = {
            title: 'Updated Todo Title',
            completed: true,
        };

        const response = await this.makeRequest('PUT', `/todos/${todoId}`, updateData);

        if (response.statusCode !== 200) {
            throw new Error(`PUT /todos/:id should return 200, got ${response.statusCode}`);
        }

        if (!response.body.success) {
            throw new Error('Response should have success: true');
        }

        const updatedTodo = response.body.data;
        if (updatedTodo.title !== 'Updated Todo Title' || updatedTodo.completed !== true) {
            throw new Error('Todo should be updated with new values');
        }

        if (updatedTodo.description !== 'Original description') {
            throw new Error('Unchanged fields should remain the same');
        }
    }

    /**
     * Test: DELETE /todos/:id should delete todo
     */
    async testDeleteTodo() {
        const newTodo = {
            title: 'Test Todo for Delete',
            description: 'This todo will be deleted',
        };

        const createResponse = await this.makeRequest('POST', '/todos', newTodo);
        const todoId = createResponse.body.data?.id;
        if (!todoId) {
            throw new Error("Cannot test DELETE - POST didn't return valid todo with ID");
        }

        const response = await this.makeRequest('DELETE', `/todos/${todoId}`);

        if (response.statusCode !== 200) {
            throw new Error(`DELETE /todos/:id should return 200, got ${response.statusCode}`);
        }

        if (!response.body.success) {
            throw new Error('Response should have success: true');
        }

        if (!response.body.message) {
            throw new Error('Response should have success message');
        }

        const getResponse = await this.makeRequest('GET', `/todos/${todoId}`);
        if (getResponse.statusCode !== 404) {
            throw new Error('Deleted todo should return 404 when accessed');
        }
    }

    /**
     * Test: Validation middleware & error handling
     */
    async testValidationAndErrorHandling() {
        // 404 for non-existent todo
        const response404 = await this.makeRequest('GET', '/todos/99999');
        if (response404.statusCode !== 404 || response404.body.success !== false) {
            throw new Error('Non-existent todo should return 404 with success: false');
        }

        // 400 for missing title on create
        const missingTitleRes = await this.makeRequest('POST', '/todos', {});
        if (
            missingTitleRes.statusCode !== 400 ||
            !missingTitleRes.body.errors?.includes('Todo title required for create operation')
        ) {
            throw new Error('Missing title should fail validation with 400');
        }

        // 400 for invalid types & whitespace title
        const invalidTypesRes = await this.makeRequest('POST', '/todos', {
            title: '   ',
            description: 123,
            completed: 'yes',
        });
        if (
            invalidTypesRes.statusCode !== 400 ||
            !invalidTypesRes.body.errors?.includes('Todo title can not be only whitespace') ||
            !invalidTypesRes.body.errors?.includes('Todo description must be string') ||
            !invalidTypesRes.body.errors?.includes('Todo completed must be boolean')
        ) {
            throw new Error('Invalid field types/whitespace should fail with 400');
        }

        // 400 for malformed JSON
        const malformedJsonRes = await this.makeRequest('POST', '/todos', 'invalid json');
        if (malformedJsonRes.statusCode !== 400) {
            throw new Error('Invalid JSON should return 400');
        }
    }

    /**
     * Test: Query parameter filtering
     */
    async testQueryFiltering() {
        await this.makeRequest('POST', '/todos', {
            title: 'Completed Todo',
            completed: true,
        });
        await this.makeRequest('POST', '/todos', {
            title: 'Incomplete Todo',
            completed: false,
        });

        const completedResponse = await this.makeRequest('GET', '/todos?completed=true');

        if (completedResponse.statusCode !== 200) {
            throw new Error('Query filtering should work');
        }

        if (!Array.isArray(completedResponse.body.data)) {
            throw new Error('Filtered response should return data array');
        }
    }

    /**
     * Run all tests
     */
    async runAllTests() {
        console.log('🚀 Starting Todo Server Tests...\n');

        await this.setupTestEnvironment();

        try {
            await this.runTest('Server: Basic functionality', () => this.testServerBasics());
            await this.runTest('GET /todos: Get all todos', () => this.testGetAllTodos());
            await this.runTest('POST /todos: Create new todo', () => this.testCreateTodo());
            await this.runTest('GET /todos/:id: Get todo by ID', () => this.testGetTodoById());
            await this.runTest('PUT /todos/:id: Update todo', () => this.testUpdateTodo());
            await this.runTest('DELETE /todos/:id: Delete todo', () => this.testDeleteTodo());
            await this.runTest('Validation & Error: Middleware and error handling', () =>
                this.testValidationAndErrorHandling(),
            );
            await this.runTest('Query: Filtering support', () => this.testQueryFiltering());
            this.printResults();
        } finally {
            await this.cleanupTestEnvironment();
        }
    }
    /**
• Print test results summary
*/
    printResults() {
        console.log('\n📊 Test Results:');
        console.log('==================');
        const passed = this.testResults.filter((r) => r.status === 'PASS').length;
        const failed = this.testResults.filter((r) => r.status === 'FAIL').length;
        console.log(`✅ Passed: ${passed}`);
        console.log(`❌ Failed: ${failed}`);
        console.log(`📈 Success Rate: ${Math.round((passed / this.testResults.length) * 100)}%`);
        if (failed > 0) {
            console.log('\n❌ Failed Tests:');
            this.testResults
                .filter((r) => r.status === 'FAIL')
                .forEach((r) => console.log(`  - ${r.name}: ${r.error}`));
        }
        console.log('\n' + (failed === 0 ? '🎉 All tests passed!' : '🔧 Some tests need attention.'));
    }
}
/**
• Main test execution
*/
async function runTests() {
    try {
        const tester = new TodoServerTester();
        await tester.runAllTests();
    } catch (error) {
        console.error('❌ Test setup failed:', error.message);
    }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    console.log('🧪 Todo Server Test Suite');
    console.log('==========================\n');
    runTests();
}