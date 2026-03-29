const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.resolve(__dirname, 'lms.sqlite');
const schemaPath = path.resolve(__dirname, 'schema.sql');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run('PRAGMA foreign_keys = ON;', (err) => {
            if (err) console.error("Error setting PRAGMA", err.message);
            else console.log("Foreign keys enabled.");
        });

        // Setup the database based on the schema and seed data
        const initDB = () => {
            const schema = fs.readFileSync(schemaPath, 'utf8');
            db.exec(schema, (err) => {
                if (err) {
                    console.error('Failed to initialize database schema:', err.message);
                } else {
                    console.log('Database schema and dummy data initialized successfully.');
                }
            });
        };
        initDB();
    }
});

module.exports = db;
