// Express.js app with GET /todos/:id endpoint
const express = require("express");
const router = express.Router();
const { mockList } = require('./task-01');

// TODO: implement todos storage and GET /todos/:id logic
router.get("/:id", (req, res) => {
    const id = Number(req.params.id);
    const todo = mockList.find((item) => item.id === id);
    if (!todo) {
        return res.status(404).json({ error: `Todo ${id} not found` });
    } else {
        return res.status(200).json(todo);
    }
});

module.exports = router;

// Tested on NodeJS 26.13.1
// Run express tests from root. Install "supertest" before (npm --prefix Node-Express-Nest/v0/solutions/express-app install -D supertest)
// npx jest express.test.js --roots Node-Express-Nest/v0/solutions/express-app --verbose --watchAll=false