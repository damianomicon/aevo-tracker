// ============================================
// AEVO Tracker - Database Queries (SQLite3)
// ============================================
// Purpose: Contains modular CRUD operations for the database
// Modularity: Each function is Promise-based for use in async IPC calls

const db = require('./db');

/**
 * Log a new study session
 * @param {string} type - Session type (flashcards, mc, oral)
 * @param {number} duration - Duration in minutes
 * @returns {Promise<number>} Newly inserted session ID
 */
function logSession(type, duration) {
  return new Promise((resolve, reject) => {
    const timestamp = new Date().toISOString();
    const sql = `
      INSERT INTO sessions (type, duration, timestamp)
      VALUES (?, ?, ?)
    `;
    db.run(sql, [type, duration, timestamp], function (err) {
      if (err) {
        console.error('❌ logSession failed:', err.message);
        reject(err);
      } else {
        console.log(`✅ Session logged [${type}] ${duration}min`);
        resolve(this.lastID);
      }
    });
  });
}

/**
 * Retrieve all sessions, newest first
 * @returns {Promise<Array>} List of sessions
 */
function getAllSessions() {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT * FROM sessions
      ORDER BY timestamp DESC
    `;
    db.all(sql, (err, rows) => {
      if (err) {
        console.error('❌ getAllSessions failed:', err.message);
        reject(err);
      } else {
        resolve(rows || []);
      }
    });
  });
}

/**
 * Retrieve aggregated session statistics
 * @returns {Promise<Object>} { sessions, totalMinutes }
 */
function getStats() {
  return new Promise((resolve, reject) => {
    const result = {};

    // 1️⃣ Count sessions per type
    db.all(`SELECT type, COUNT(*) AS count FROM sessions GROUP BY type`, (err, typeCounts) => {
      if (err) {
        console.error('❌ getStats (counts) failed:', err.message);
        return reject(err);
      }
      result.sessions = typeCounts || [];

      // 2️⃣ Total study minutes
      db.get(`SELECT SUM(duration) AS totalMinutes FROM sessions`, (err2, total) => {
        if (err2) {
          console.error('❌ getStats (sum) failed:', err2.message);
          return reject(err2);
        }
        result.totalMinutes = total?.totalMinutes || 0;
        resolve(result);
      });
    });
  });
}

/**
 * Delete a specific session by ID
 * @param {number} id - Session ID
 * @returns {Promise<boolean>} Deletion success flag
 */
function deleteSession(id) {
  return new Promise((resolve, reject) => {
    const sql = `DELETE FROM sessions WHERE id = ?`;
    db.run(sql, [id], function (err) {
      if (err) {
        console.error('❌ deleteSession failed:', err.message);
        reject(err);
      } else {
        resolve(this.changes > 0);
      }
    });
  });
}

// ============================================
// Module Exports
// ============================================
module.exports = {
  logSession,
  getAllSessions,
  getStats,
  deleteSession,
};
