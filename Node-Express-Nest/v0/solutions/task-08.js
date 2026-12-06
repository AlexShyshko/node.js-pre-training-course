const path = require('path');
// Express.js static files serving for ToDo frontend
// TODO: implement
const publicDirPath = path.join(__dirname, 'express-app', 'public');
module.exports = publicDirPath;

// Tested on NodeJS 26.13.1
// Run express tests from root. Install "supertest" before (npm --prefix Node-Express-Nest/v0/solutions/express-app install -D supertest)
// npx jest express.test.js --roots Node-Express-Nest/v0/solutions/express-app --verbose --watchAll=false