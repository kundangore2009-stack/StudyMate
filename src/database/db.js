
const Database = require('better-sqlite3');
const path = require('path');

// Create database folder path
const dbPath = path.join(__dirname, 'studymate.db');

// Connect to SQLite database
const db = new Database(dbPath);

// Enable foreign key support
db.pragma('foreign_keys = ON');

// Confirm database connection
console.log('StudyMate SQLite database connected successfully!');

module.exports = db;
