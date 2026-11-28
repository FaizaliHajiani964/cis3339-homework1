// Entry point: loads configuration, starts the HTTP server, and connects to MongoDB.
const path = require('path');

// Load backend/.env no matter which directory the server is started from.
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

const { createApp } = require('./src/app');
const { connectToDatabase, disconnectFromDatabase } = require('./src/config/db');

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error('MONGODB_URI is not set. Add it to backend/.env, for example:');
    console.error('  MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1');
    process.exit(1);
}

const app = createApp();

const server = app.listen(PORT, (error) => {
    if (error) {
        if (error.code === 'EADDRINUSE') {
            console.error(`Port ${PORT} is already in use. Stop the other program or change PORT in backend/.env.`);
        } else {
            console.error('The server could not start:', error.message);
        }
        process.exit(1);
    }

    console.log(`Student Records is running at http://localhost:${PORT}`);
});

// The server starts right away; the database connects (and reconnects) in the background.
// Until MongoDB is reachable the API answers with 503 instead of crashing.
connectToDatabase(MONGODB_URI);

async function shutDown() {
    server.close();
    await disconnectFromDatabase();
    process.exit(0);
}

process.on('SIGINT', shutDown);
process.on('SIGTERM', shutDown);
