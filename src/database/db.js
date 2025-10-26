// ============================================
// AEVO Tracker - Database Initialization (SQLite3)
// ============================================
// Purpose: Initialize database, ensure schema, and connect safely
// Modularity: Used by queries.js and app-wide data modules

const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const { DB_PATH } = require('../utils/constants');

// ===============================
// 1. Ensure data directory exists
// ===============================
const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// ===============================
// 2. Initialize database connection
// ===============================
const dbFile = path.join(dataDir, 'aevo.db');
const db = new sqlite3.Database(dbFile, (err) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
  } else {
    console.log('✅ Database connected successfully');
  }
});

// ===============================
// 3. Define schema (run once)
// ===============================
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,           -- flashcards, mc, oral, etc.
      duration INTEGER DEFAULT 0,   -- minutes
      timestamp TEXT NOT NULL       -- ISO date string
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS streaks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT UNIQUE,
      total_minutes INTEGER DEFAULT 0
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      total_hours REAL DEFAULT 0,
      flashcard_sessions INTEGER DEFAULT 0,
      mc_sessions INTEGER DEFAULT 0,
      oral_sessions INTEGER DEFAULT 0
    )
  `);
});

// ===============================
// 4. Graceful Close (optional)
// ===============================
process.on('exit', () => {
  db.close((err) => {
    if (err) {
      console.error('❌ Error closing database:', err.message);
    } else {
      console.log('💾 Database closed cleanly');
    }
  });
});

// ===============================
// 5. Export database instance
// ===============================
module.exports = db;
