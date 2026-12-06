const logs = [];
// Express.js logging middleware for ToDo API
function loggingMiddleware(req, res, next) {
    // TODO: implement logging
    const log = `${req.method} ${req.url}`;
    logs.push(log);
    console.log(log);
    next();
}

module.exports = loggingMiddleware;

// Tested on NodeJS 26.13.1
// Run express tests from root. Install "supertest" before (npm --prefix Node-Express-Nest/v0/solutions/express-app install -D supertest)
// npx jest express.test.js --roots Node-Express-Nest/v0/solutions/express-app --verbose --watchAll=false