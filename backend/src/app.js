// Builds the Express application: the JSON API under /api plus the built Vue frontend.
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');

const { isDatabaseReady } = require('./config/db');
const requireDatabase = require('./middleware/requireDatabase');
const { apiNotFound, errorHandler } = require('./middleware/errorHandler');
const studentsRouter = require('./routes/students');
const coursesRouter = require('./routes/courses');
const enrollmentsRouter = require('./routes/enrollments');

// `npm run build` writes the production frontend here.
const CLIENT_DIST = path.join(__dirname, '..', '..', 'frontend', 'dist');
const CLIENT_INDEX = path.join(CLIENT_DIST, 'index.html');

function createApp() {
    const app = express();

    app.disable('x-powered-by');
    app.use(cors());
    app.use(express.json({ limit: '100kb' }));

    // ----- API -----
    app.get('/api/health', (req, res) => {
        res.json({ status: 'ok', database: isDatabaseReady() ? 'connected' : 'disconnected' });
    });

    app.use('/api', requireDatabase);
    app.use('/api/students', studentsRouter);
    app.use('/api/courses', coursesRouter);
    app.use('/api/enrollments', enrollmentsRouter);
    app.use('/api', apiNotFound);

    // ----- Production frontend -----
    // Serve the compiled JavaScript, CSS, and font files.
    app.use(express.static(CLIENT_DIST));

    // Vue Router handles page URLs such as /courses in the browser. When one of those
    // URLs is opened or refreshed directly, send index.html so the page loads instead
    // of returning a 404.
    app.use((req, res, next) => {
        const isPageRequest = (req.method === 'GET' || req.method === 'HEAD') && !path.extname(req.path);
        if (!isPageRequest) {
            return next();
        }

        if (!fs.existsSync(CLIENT_INDEX)) {
            return res
                .status(503)
                .type('text/plain')
                .send('The frontend has not been built yet. Run "npm run build", then reload this page.');
        }

        res.sendFile(CLIENT_INDEX);
    });

    // Anything left over (for example a missing asset file).
    app.use((req, res) => {
        res.status(404).json({ error: 'Not found.' });
    });

    app.use(errorHandler);

    return app;
}

module.exports = { createApp };
