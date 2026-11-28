// An error that carries the HTTP status code the API should respond with.
class HttpError extends Error {
    // `fields` is an optional map of form field name -> message, so the frontend can
    // show the problem next to the input that caused it.
    constructor(status, message, fields) {
        super(message);
        this.name = 'HttpError';
        this.status = status;
        this.fields = fields;
    }
}

// MongoDB reports a unique-index violation with error code 11000.
function isDuplicateKeyError(error) {
    return Boolean(error) && error.code === 11000;
}

module.exports = { HttpError, isDuplicateKeyError };
