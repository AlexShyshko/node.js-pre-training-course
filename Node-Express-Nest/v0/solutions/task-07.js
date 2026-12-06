// Express.js error handler middleware for ToDo API
// TODO: implement
function errorHandler(err, req, res, next) {
    const statusCode = err.status || 500;
    const message = err.message || "Internal Server Error";

    res.status(statusCode).json({
        error: message,
    });
}

module.exports = errorHandler;

// Tested on NodeJS 26.13.1
// Run express tests from root. Install "supertest" before (npm --prefix Node-Express-Nest/v0/solutions/express-app install -D supertest)
// npx jest express.test.js --roots Node-Express-Nest/v0/solutions/express-app --verbose --watchAll=false