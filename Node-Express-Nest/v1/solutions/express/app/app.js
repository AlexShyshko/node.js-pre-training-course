import express from 'express';
import { pathToFileURL } from 'node:url';
import {
    loggerMiddleware,
    timerMiddleware,
    customHeaderInjectorMiddleware,
    inspectMiddlewaresHandler,
} from '../task-01.js';
import { userByIdHandler } from '../task-02.js';
import { errorHandlerMiddleware } from '../task-03.js';
import { dh } from '../../../../../dye-hard/dye-hard.obf.js';

const PORT_DEFAULT = 3000;
let expressServer = null;

const app = express();

// Task 1 Middlewares
app.use(loggerMiddleware);
app.use(timerMiddleware);
app.use(customHeaderInjectorMiddleware);

// Task 1 & Task 2 Routes
app.get('/inspect-middlewares', inspectMiddlewaresHandler);
app.get('/users/:id', userByIdHandler);

// Task 3 Error Handler
app.use(errorHandlerMiddleware);

app.start = (port = PORT_DEFAULT) => {
    return new Promise((resolve, reject) => {
        expressServer = app.listen(port, () => {
            dh.log(`Server running at http://localhost:${expressServer.address().port}`, dh.BACKGROUNDS.yellow_bgc);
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
            expressServer = null;
            resolve();
        });
    });
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    app.start();
}

export default app;