const { isDatabaseReady } = require('../config/db');

// Answer with 503 Service Unavailable while MongoDB is not connected, so the frontend
// can show a clear message instead of a request that hangs.
function requireDatabase(req, res, next) {
    if (isDatabaseReady()) {
        return next();
    }

    res.status(503).json({
        error: 'The database is not available right now. Make sure MongoDB is running, then try again.',
    });
}

module.exports = requireDatabase;
