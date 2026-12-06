import crypto from 'node:crypto';
import { dh } from '../../../../dye-hard/dye-hard.obf.js';

export const loggerMiddleware = (req, res, next) => {
    req.middlewareExecutionOrder = ['loggerMiddleware'];
    dh.log(`[1. Logger middleware] request ${req.method} ${req.originalUrl}`, dh.BRIGHT_COLORS.green_bright);
    next();
};

export const timerMiddleware = (req, res, next) => {
    req.middlewareExecutionOrder.push('timerMiddleware');
    const start = process.hrtime.bigint();
    dh.log('[2. Timer middleware] Started', dh.COLORS.yellow);

    res.on('finish', () => {
        const durationSec = Number(process.hrtime.bigint() - start) / 1000000000;
        dh.log(`[2. Timer middleware] Finished in ${durationSec.toFixed(6)} s`, dh.BRIGHT_COLORS.yellow_bright);
    });

    next();
};

export const customHeaderInjectorMiddleware = (req, res, next) => {
    req.middlewareExecutionOrder.push('customHeaderInjectorMiddleware');
    dh.log('[3. Header Injector] Added header X-Request-Id', dh.BRIGHT_COLORS.magenta_bright);
    res.setHeader('X-Request-Id', crypto.randomUUID());
    next();
};

export const inspectMiddlewaresHandler = (req, res) => {
    res.status(200).json({ middlewareExecutionOrder: req.middlewareExecutionOrder });
};

// Tested on NodeJS 26.13.1
// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/express/task-01.js

// Run tests (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/express/task-01-test.js