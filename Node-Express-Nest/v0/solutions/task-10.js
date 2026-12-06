// Express.js GET /todos/search endpoint with query params
const express = require("express");
const router = express.Router();
const { mockList } = require("./task-01");

const STRING_TO_BOOLEAN_MAP = {
  true: true,
  false: false,
};
// TODO: implement
router.get("/search", (req, res) => {
    const { id, title, completed } = req.query;

    const filtered = mockList.filter((todo) => {
        if (id !== undefined && todo.id !== Number(id)) {
            return false;
        }
        if (title !== undefined && !todo.title.toLowerCase().includes(String(title).toLowerCase())) {
            return false;
        }
        if (completed !== undefined && completed !== '') {

            if (Object.hasOwn(STRING_TO_BOOLEAN_MAP, completed)) {
                return todo.completed === STRING_TO_BOOLEAN_MAP[completed];
            } else {
                return false;
            }
            
        }
        return true;
    });

    res.json(filtered);
});

module.exports = router;

// Tested on NodeJS 26.13.1
// Run express tests from root. Install "supertest" before (npm --prefix Node-Express-Nest/v0/solutions/express-app install -D supertest)
// npx jest express.test.js --roots Node-Express-Nest/v0/solutions/express-app --verbose --watchAll=false
