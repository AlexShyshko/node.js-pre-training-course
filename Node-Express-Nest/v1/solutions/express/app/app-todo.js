import express from 'express';
import { pathToFileURL } from 'node:url';
import { validateTodoPayloadMiddleware } from '../task-04.js';
import {
    requestLoggerAndMetricsMiddleware,
    getMetricsHandler,
    getAnalyticsHandler,
    getEventsHandler,
} from '../task-05.js';
import { TodoServer } from '../../node/task-05.js';
import { dh } from '../../../../../dye-hard/dye-hard.obf.js';

const PORT_DEFAULT = 3000;
let expressServer = null;
let todoService = null;

const app = express();

app.use(express.json());

// Task 5 Metrics Middleware
app.use(requestLoggerAndMetricsMiddleware);

// Task 4 Todo CRUD Routes
app.get('/todos', (req, res) => todoService.getAllTodos(req, res, req.query));
app.get('/todos/:id', (req, res) => todoService.getTodoById(req, res, req.params.id));
app.post('/todos', validateTodoPayloadMiddleware, (req, res) => todoService.createTodo(req, res));
app.put('/todos/:id', validateTodoPayloadMiddleware, (req, res) => todoService.updateTodo(req, res, req.params.id));
app.delete('/todos/:id', (req, res) => todoService.deleteTodo(req, res, req.params.id));

// Task 5 Observability Routes
app.get('/metrics', getMetricsHandler);
app.get('/analytics', getAnalyticsHandler);
app.get('/events', getEventsHandler);

app.getService = () => todoService;

app.start = (port = PORT_DEFAULT) => {
    return new Promise((resolve, reject) => {
        todoService = new TodoServer();
        expressServer = app.listen(port, () => {
            dh.log(`Express Todo server running at http://localhost:${expressServer.address().port}`, dh.BACKGROUNDS.yellow_bgc);
            resolve(expressServer);
        });
        expressServer.on('error', reject);
    });
};

app.stop = () => {
    return new Promise((resolve, reject) => {
        if (!expressServer) return resolve();
        expressServer.close((err) => {
            if (err) return reject(err);
            todoService = null;
            expressServer = null;
            resolve();
        });
    });
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    app.start();
}

export default app;