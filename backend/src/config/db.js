// MongoDB connection management.
const mongoose = require('mongoose');

const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const RETRY_DELAY_MS = 5000;

// Collections and indexes are created explicitly in initializeDatabase(), after the
// connection is confirmed, so the unique indexes exist before the first write.
mongoose.set('autoCreate', false);
mongoose.set('autoIndex', false);

let ready = false;
let shuttingDown = false;
let retryTimer = null;

mongoose.connection.on('disconnected', () => {
    if (ready && !shuttingDown) {
        console.error('Lost the connection to MongoDB. Waiting for it to come back...');
    }
});

mongoose.connection.on('reconnected', () => {
    if (ready && !shuttingDown) {
        console.log('Reconnected to MongoDB.');
    }
});

// Create every collection and index the application needs. This is safe to run on an
// empty or nonexistent database and does nothing when the structures already exist.
async function initializeDatabase() {
    for (const Model of [Student, Course, Enrollment]) {
        await Model.createCollection();
        await Model.createIndexes();
    }
}

// Open the connection once and prepare the database. Throws if MongoDB is unreachable.
async function openConnection(uri) {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    await initializeDatabase();
    ready = true;
}

// Connect to MongoDB. If the first attempt fails (for example because MongoDB has not
// been started yet), keep retrying instead of crashing the server.
async function connectToDatabase(uri) {
    try {
        await openConnection(uri);
        console.log(`Connected to MongoDB database "${mongoose.connection.name}".`);
    } catch (error) {
        ready = false;
        if (shuttingDown) {
            return;
        }

        console.error(`Could not connect to MongoDB: ${error.message}`);
        console.error(`Make sure MongoDB is running locally. Trying again in ${RETRY_DELAY_MS / 1000} seconds...`);

        await mongoose.disconnect().catch(() => {});
        retryTimer = setTimeout(() => connectToDatabase(uri), RETRY_DELAY_MS);
    }
}

async function disconnectFromDatabase() {
    shuttingDown = true;
    clearTimeout(retryTimer);
    await mongoose.disconnect().catch(() => {});
}

// True only when the connection is open and the collections/indexes are in place.
function isDatabaseReady() {
    return ready && mongoose.connection.readyState === 1;
}

module.exports = {
    openConnection,
    connectToDatabase,
    disconnectFromDatabase,
    isDatabaseReady,
};
