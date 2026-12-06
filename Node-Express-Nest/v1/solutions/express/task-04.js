import { Readable } from 'node:stream';

export const validateTodoPayloadMiddleware = (req, res, next) => {
    const isCreate = req.method === 'POST';
    const errors = [];
    const { title, description, completed } = req.body || {};

    if (isCreate && (title === undefined || title === null || title === '')) {
        errors.push('Todo title required for create operation');
    } else if (title !== undefined) {
        if (typeof title !== 'string') {
            errors.push('Todo title must be string');
        } else if (!title.trim()) {
            errors.push('Todo title can not be only whitespace');
        }
    }

    if (description !== undefined && typeof description !== 'string') {
        errors.push('Todo description must be string');
    }

    if (completed !== undefined && typeof completed !== 'boolean') {
        errors.push('Todo completed must be boolean');
    }

    if (errors.length > 0) {
        req.app.getService().emit('validationError', {
            timestamp: new Date().toISOString(),
            operation: isCreate ? 'createTodo' : 'updateTodo',
            errors,
        });
        res.status(400).json({ success: false, errors });
        return;
    }

    const replayStream = Readable.from([JSON.stringify(req.body || {})]);
    req.on = replayStream.on.bind(replayStream);

    next();
};

// Tested on NodeJS 26.13.1
// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/express/task-04.js

// Run tests (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/express/task-04-test.js