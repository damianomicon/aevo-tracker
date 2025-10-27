// ============================================
// AEVO Tracker - Database Initialization (SQLite3)
// ============================================

const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

// Ensure data directory exists
const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// Initialize database connection
const dbFile = path.join(dataDir, 'aevo.db');
const db = new sqlite3.Database(dbFile, (err) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
  } else {
    console.log('✅ Database connected successfully');
  }
});

// ===============================
// UPDATED SCHEMA - Full Feature Set
// ===============================
db.serialize(() => {
  // 1. Flashcard master list (all cards created)
  db.run(`
    CREATE TABLE IF NOT EXISTS flashcards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_date TEXT NOT NULL,
      content TEXT DEFAULT ''
    )
  `);

  // 2. Flashcard review logs (each review = 1 row)
  db.run(`
    CREATE TABLE IF NOT EXISTS flashcard_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      card_id INTEGER NOT NULL,
      review_date TEXT NOT NULL,
      is_correct INTEGER NOT NULL,
      FOREIGN KEY (card_id) REFERENCES flashcards(id)
    )
  `);

  // 2b. Flashcard session logs (track each practice session)
  db.run(`
    CREATE TABLE IF NOT EXISTS flashcard_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_date TEXT NOT NULL,
      cards_reviewed INTEGER DEFAULT 0,
      cards_correct INTEGER DEFAULT 0,
      cards_incorrect INTEGER DEFAULT 0
    )
  `);

  // 3. MC question sessions by Handlungsfeld
  db.run(`
    CREATE TABLE IF NOT EXISTS mc_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_date TEXT NOT NULL,
      hf1_correct INTEGER DEFAULT 0,
      hf1_incorrect INTEGER DEFAULT 0,
      hf2_correct INTEGER DEFAULT 0,
      hf2_incorrect INTEGER DEFAULT 0,
      hf3_correct INTEGER DEFAULT 0,
      hf3_incorrect INTEGER DEFAULT 0,
      hf4_correct INTEGER DEFAULT 0,
      hf4_incorrect INTEGER DEFAULT 0
    )
  `);

  // 4. Oral exam practice sessions
  db.run(`
    CREATE TABLE IF NOT EXISTS oral_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_date TEXT NOT NULL,
      type TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      questions_answered INTEGER DEFAULT 0,
      questions_correct INTEGER DEFAULT 0,
      questions_incorrect INTEGER DEFAULT 0,
      self_rating INTEGER DEFAULT NULL
    )
  `);

  // 5. Study streak tracker (daily activity log)
  db.run(`
    CREATE TABLE IF NOT EXISTS daily_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      log_date TEXT NOT NULL UNIQUE,
      has_activity INTEGER DEFAULT 1
    )
  `);

  console.log('✅ Database schema initialized');
});

// Graceful close
process.on('exit', () => {
  db.close((err) => {
    if (err) {
      console.error('❌ Error closing database:', err.message);
    } else {
      console.log('💾 Database closed cleanly');
    }
  });
});

module.exports = db;
