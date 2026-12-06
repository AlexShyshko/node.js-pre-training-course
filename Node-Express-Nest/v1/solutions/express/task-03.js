import { dh } from '../../../../dye-hard/dye-hard.obf.js';

export function errorHandlerMiddleware(err, req, res, next) {
    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';
    const timestamp = new Date().toISOString();
    const errors = err.errors;

    const errorMessage = dh.colorizeBulk([
        [timestamp, dh.BRIGHT_BACKGROUNDS.red_bright_bgc],
        [` - ${message}${err.errors ? err.errors.join(' ') : ''}`, dh.BRIGHT_COLORS.red_bright],
    ]);
    console.log(errorMessage.join(''));

    res.status(status).json({
        status,
        message,
        timestamp,
        errors,
    });
}

// Tested on NodeJS 26.13.1
// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/express/task-03.js

// Run tests (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/express/task-03-test.js