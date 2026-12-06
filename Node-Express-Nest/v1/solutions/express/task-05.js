import { dh } from '../../../../dye-hard/dye-hard.obf.js';

export const metrics = {
    totalRequests: 0,
    totalResponseTimeSec: 0,
    averageResponseTimeSec: 0,
    requestsByMethod: {},
    requestsByStatus: {},
};

export const requestLoggerAndMetricsMiddleware = (req, res, next) => {
    const start = process.hrtime.bigint();
    const timestamp = new Date().toISOString();

    res.on('finish', () => {
        const durationSec = Number(process.hrtime.bigint() - start) / 1000000000;

        metrics.totalRequests += 1;
        metrics.totalResponseTimeSec = Number((metrics.totalResponseTimeSec + durationSec).toFixed(4));
        metrics.averageResponseTimeSec = Number((metrics.totalResponseTimeSec / metrics.totalRequests).toFixed(4));
        metrics.requestsByMethod[req.method] = (metrics.requestsByMethod[req.method] || 0) + 1;
        metrics.requestsByStatus[res.statusCode] = (metrics.requestsByStatus[res.statusCode] || 0) + 1;

        const infoMessage = dh.colorizeBulk([
            [timestamp, dh.BRIGHT_BACKGROUNDS.green_bright_bgc],
            [` - ${req.method} ${req.originalUrl}`, dh.BRIGHT_COLORS.green_bright],
            [' => '],
            [`RESPONSE (code ${res.statusCode}) in ${durationSec.toFixed(4)} sec`, dh.BRIGHT_COLORS.yellow_bright],
        ]);

        console.log(infoMessage.join(''));
    });

    next();
};

export const getMetricsHandler = (req, res) => {
    res.status(200).json({
        success: true,
        data: {
            ...metrics,
            requestsByMethod: { ...metrics.requestsByMethod },
            requestsByStatus: { ...metrics.requestsByStatus },
        },
    });
};

export const getAnalyticsHandler = (req, res) => {
    res.status(200).json({
        success: true,
        data: req.app.getService().analytics.getStats(),
    });
};

export const getEventsHandler = (req, res) => {
    res.status(200).json({
        success: true,
        count: req.app.getService().recentEvents.length,
        data: [...req.app.getService().recentEvents],
    });
};

// Tested on NodeJS 26.13.1
// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/express/task-05.js

// Run tests (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/express/task-05-test.js