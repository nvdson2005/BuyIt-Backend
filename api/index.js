require('dotenv').config();
const app = require('../src/app');
const client = require('../src/db/pg_client');

// Connect to database
client.connect().then(() => {
    console.log("Connected to the database successfully");
}).catch(err => {
    console.error("Database connection error:", err.stack);
});

// Export the app as a serverless function
module.exports = app;

