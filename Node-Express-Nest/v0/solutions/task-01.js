// Express.js app with GET /todos endpoint
const express = require("express");
const router = express.Router();


// TODO: implement todos storage and GET /todos logic
const mockList = [ { id: 1, title: 'Buy milk', completed: false } ];

router.get("/", (req, res) => {
    res.status(200).json(mockList);
});

module.exports = { router, mockList };

// Tested on NodeJS 26.13.1
// Run express tests from root. Install "supertest" before (npm --prefix Node-Express-Nest/v0/solutions/express-app install -D supertest)
// npx jest express.test.js --roots Node-Express-Nest/v0/solutions/express-app --verbose --watchAll=false