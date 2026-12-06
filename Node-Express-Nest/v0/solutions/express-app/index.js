const express = require("express");
const app = express();
const loggingMiddleware = require("../task-03");
const { router: GET_todos } = require("../task-01");
const GET_todos_id = require("../task-04");
const POST_todos = require("../task-02");
const errorHandler = require("../task-07");
const publicDirPath = require("../task-08");
const GET_todos_query = require("../task-10");

app.use(express.json());

// TODO: Add routes and middleware here
app.use(loggingMiddleware);
app.use('/static', express.static(publicDirPath));
app.use("/todos", GET_todos);
app.use("/todos", GET_todos_query);
app.use("/todos", GET_todos_id);
app.use("/todos", POST_todos);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Express app listening on port ${PORT}`);
});

module.exports = app;

// Tested on NodeJS 26.13.1
// run application
// node Node-Express-Nest/v0/solutions/express-app/index.js