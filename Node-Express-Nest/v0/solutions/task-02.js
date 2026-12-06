// Express.js app with POST /todos endpoint
const express = require('express');
const router = express.Router();
const { mockList } = require('./task-01');

// TODO: implement todos storage and POST /todos logic
router.post("/", (req, res) => {
    const title = req.body.title;
    const lastTodo = mockList.at(-1);
    const newTodo = {id: lastTodo.id + 1, title: title, completed: false};
    mockList.push(newTodo);
    res.status(201).json(newTodo);
});

module.exports = router;

// Tested on NodeJS 26.13.1
// Run express tests from root. Install "supertest" before (npm --prefix Node-Express-Nest/v0/solutions/express-app install -D supertest)
// npx jest express.test.js --roots Node-Express-Nest/v0/solutions/express-app --verbose --watchAll=false