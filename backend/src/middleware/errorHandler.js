const { HttpError, isDuplicateKeyError } = require('../utils/httpError');

// Any /api request that did not match a route.
function apiNotFound(req, res) {
    res.status(404).json({ error: `There is no API endpoint for ${req.method} ${req.originalUrl}.` });
}

function isDatabaseConnectionError(error) {
    return /^Mongo(ose)?(Network|ServerSelection|NotConnected|TopologyClosed|PoolCleared)/.test(error.name || '');
}

// Central error handler. Express 5 forwards errors thrown inside async route handlers
// here, so every failure is turned into a JSON response with a fitting status code.
// (Express recognises an error handler by its four parameters, so `next` must stay.)
function errorHandler(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }

    // Errors the routes raise on purpose (not found, duplicate, bad input).
    if (error instanceof HttpError) {
        const body = { error: error.message };
        if (error.fields) {
            body.fields = error.fields;
        }
        return res.status(error.status).json(body);
    }

    // Mongoose schema validation failed: report one message per field.
    if (error.name === 'ValidationError' && error.errors) {
        const fields = {};
        for (const [field, detail] of Object.entries(error.errors)) {
            fields[field] = detail.message;
        }
        return res.status(400).json({ error: 'Some fields need attention.', fields });
    }

    if (error.name === 'CastError') {
        return res.status(400).json({ error: 'The request contains a value in the wrong format.' });
    }

    if (isDuplicateKeyError(error)) {
        return res.status(409).json({ error: 'That record already exists.' });
    }

    // Problems reading the request body.
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'The request body must be valid JSON.' });
    }
    if (error.type === 'entity.too.large') {
        return res.status(413).json({ error: 'The request body is too large.' });
    }

    if (isDatabaseConnectionError(error)) {
        return res.status(503).json({
            error: 'The database is not available right now. Make sure MongoDB is running, then try again.',
        });
    }

    console.error('Unexpected server error:', error);
    res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
}

module.exports = { apiNotFound, errorHandler };
