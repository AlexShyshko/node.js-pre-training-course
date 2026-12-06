import { dh } from '../../../../dye-hard/dye-hard.obf.js';

export const userByIdHandler = (req, res) => {
    const paramId = req.params.id;
    const queryActive = req.query.active;
    const numId = Number(paramId);
    let validationFailed = false;
    const errors = [];

    if (!Number.isInteger(numId)) {
        validationFailed = true;
        const error = `Invalid user id: ${paramId}. Parameter "id" must be a valid number.`;
        errors.push(error);
        dh.log(error, dh.COLORS.red);
    }

    if (queryActive !== 'true' && queryActive !== 'false') {
        validationFailed = true;
        const error = `Invalid active query: ${queryActive}. Query parameter "active" must be "true" or "false".`;
        errors.push(error);
        dh.log(error, dh.COLORS.red);
    }

    if (validationFailed) {
        const error = new Error('Validation failed.');
        error.status = 400;
        error.errors = errors;
        throw error;
    }

    const statusText = queryActive === 'true' ? 'active' : 'inactive';
    const message = `User ${numId} is ${statusText}.`;
    dh.log(`${message}`, dh.COLORS.green);
    res.status(200).json({ message });
};

// Tested on NodeJS 26.13.1
// Run app (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/express/task-02.js

// Run tests (FROM ROOT OF "Pre-Internship ToDo Course" REPOSITORY!):
// node Node-Express-Nest/v1/solutions/express/task-02-test.js