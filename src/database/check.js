
const db = require('./db');

// Get all database tables
const tables = db.prepare(`
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
    AND name NOT LIKE 'sqlite_%'
`).all();

console.log('\nStudyMate Database Tables:');
console.table(tables);

db.close();
