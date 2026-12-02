// Runs posts.sql with Node's built-in SQLite (Node 22.13+), no install needed.
// Usage: node run.js
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const db = new DatabaseSync(':memory:'); // database lives in memory while the script runs
const sql = fs.readFileSync(path.join(__dirname, 'posts.sql'), 'utf-8');

// Remove comment lines, then split the file into separate statements
const statements = sql
  .split('\n')
  .filter((line) => !line.trim().startsWith('--'))
  .join('\n')
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);

for (const statement of statements) {
  if (statement.toUpperCase().startsWith('SELECT')) {
    console.log(`\n${statement}`);
    console.table(db.prepare(statement).all());
  } else {
    db.exec(statement);
  }
}

db.close();
