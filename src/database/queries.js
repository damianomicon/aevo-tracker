// ============================================
// AEVO Tracker - Database Queries (SQLite3)
// ============================================
const db = require('./db');

// ============================================
// FLASHCARD OPERATIONS
// ============================================

/**
 * Create new flashcards
 * @param {string} date - ISO date string
 * @param {number} count - Number of cards created
 * @returns {Promise<number[]>} Array of new card IDs
 */
function createFlashcards(date, count) {
  return new Promise((resolve, reject) => {
    const ids = [];
    let completed = 0;

    for (let i = 0; i < count; i++) {
      db.run(
        `INSERT INTO flashcards (created_date, content) VALUES (?, ?)`,
        [date, ''],
        function (err) {
          if (err) {
            console.error('❌ createFlashcards failed:', err.message);
            return reject(err);
          }
          ids.push(this.lastID);
          completed++;
          if (completed === count) {
            console.log(`✅ Created ${count} flashcards`);
            resolve(ids);
          }
        }
      );
    }
  });
}

/**
 * Log flashcard session with session tracking
 * @param {string} date - ISO date string
 * @param {number[]} correctIds - Array of correct card IDs
 * @param {number[]} incorrectIds - Array of incorrect card IDs
 * @returns {Promise} Session ID
 */
function logFlashcardReviews(date, correctIds, incorrectIds) {
  return new Promise((resolve, reject) => {
    const allIds = [
      ...correctIds.map(id => ({ id, correct: 1 })), 
      ...incorrectIds.map(id => ({ id, correct: 0 }))
    ];
    
    if (allIds.length === 0) {
      return resolve({ success: true, sessionId: null });
    }

    // STEP 1: Create session record first
    const sessionSql = `
      INSERT INTO flashcard_sessions (
        session_date, 
        cards_reviewed, 
        cards_correct, 
        cards_incorrect
      ) VALUES (?, ?, ?, ?)
    `;
    
    db.run(
      sessionSql, 
      [date, allIds.length, correctIds.length, incorrectIds.length],
      function(err) {
        if (err) {
          console.error('❌ logFlashcardSession failed:', err.message);
          return reject(err);
        }
        
        const sessionId = this.lastID;
        
        // STEP 2: Log individual card reviews
        let completed = 0;
        allIds.forEach(({ id, correct }) => {
          db.run(
            `INSERT INTO flashcard_reviews (card_id, review_date, is_correct) VALUES (?, ?, ?)`,
            [id, date, correct],
            (err) => {
              if (err) {
                console.error('❌ logFlashcardReviews failed:', err.message);
                return reject(err);
              }
              
              completed++;
              if (completed === allIds.length) {
                console.log(`✅ Logged flashcard session ${sessionId} with ${allIds.length} reviews`);
                resolve({ success: true, sessionId });
              }
            }
          );
        });
      }
    );
  });
}


/**
 * Get all flashcard stats
 * @returns {Promise<object>}
 */
function getFlashcardStats() {
  return new Promise((resolve, reject) => {
    const stats = {};

    // Total cards created
    db.get(`SELECT COUNT(*) as total FROM flashcards`, (err, row) => {
      if (err) return reject(err);
      stats.totalCards = row.total;

      // Total reviews
      db.get(`SELECT COUNT(*) as total FROM flashcard_reviews`, (err2, row2) => {
        if (err2) return reject(err2);
        stats.totalReviews = row2.total;

        // Retention rate
        db.get(
          `SELECT 
            SUM(is_correct) as correct, 
            COUNT(*) as total 
          FROM flashcard_reviews`,
          (err3, row3) => {
            if (err3) return reject(err3);
            stats.retentionRate = row3.total > 0 ? Math.round((row3.correct / row3.total) * 100) : 0;

            // Top 5 hardest cards
            db.all(
              `SELECT 
                card_id, 
                COUNT(*) as attempts,
                SUM(CASE WHEN is_correct = 0 THEN 1 ELSE 0 END) as incorrect_count
              FROM flashcard_reviews
              GROUP BY card_id
              ORDER BY incorrect_count DESC
              LIMIT 5`,
              (err4, rows) => {
                if (err4) return reject(err4);
                stats.hardestCards = rows || [];
                resolve(stats);
              }
            );
          }
        );
      });
    });
  });
}

/**
 * Validate if card IDs exist
 * @param {number[]} ids - Array of card IDs
 * @returns {Promise<object>} { valid: true/false, maxId: number, invalidIds: [] }
 */
function validateCardIds(ids) {
  return new Promise((resolve, reject) => {
    db.get(`SELECT MAX(id) as maxId FROM flashcards`, (err, row) => {
      if (err) return reject(err);
      const maxId = row.maxId || 0;
      const invalidIds = ids.filter(id => id > maxId || id < 1);
      resolve({
        valid: invalidIds.length === 0,
        maxId,
        invalidIds
      });
    });
  });
}

// ============================================
// MC OPERATIONS
// ============================================

/**
 * Log MC session
 * @param {string} date - ISO date string
 * @param {object} data - { hf1: {correct, incorrect}, hf2: {...}, ... }
 * @returns {Promise<number>} Session ID
 */
function logMCSession(date, data) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO mc_sessions (
        session_date,
        hf1_correct, hf1_incorrect,
        hf2_correct, hf2_incorrect,
        hf3_correct, hf3_incorrect,
        hf4_correct, hf4_incorrect
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      date,
      data.hf1.correct, data.hf1.incorrect,
      data.hf2.correct, data.hf2.incorrect,
      data.hf3.correct, data.hf3.incorrect,
      data.hf4.correct, data.hf4.incorrect
    ];

    db.run(sql, params, function (err) {
      if (err) {
        console.error('❌ logMCSession failed:', err.message);
        return reject(err);
      }
      console.log(`✅ MC session logged`);
      resolve(this.lastID);
    });
  });
}

/**
 * Get MC stats
 * @returns {Promise<object>}
 */
function getMCStats() {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT 
        SUM(hf1_correct + hf2_correct + hf3_correct + hf4_correct) as totalCorrect,
        SUM(hf1_incorrect + hf2_incorrect + hf3_incorrect + hf4_incorrect) as totalIncorrect,
        SUM(hf1_correct + hf1_incorrect) as hf1Total,
        SUM(hf2_correct + hf2_incorrect) as hf2Total,
        SUM(hf3_correct + hf3_incorrect) as hf3Total,
        SUM(hf4_correct + hf4_incorrect) as hf4Total
      FROM mc_sessions`,
      (err, row) => {
        if (err) return reject(err);
        
        const totalQuestions = (row.totalCorrect || 0) + (row.totalIncorrect || 0);
        const accuracy = totalQuestions > 0 ? Math.round((row.totalCorrect / totalQuestions) * 100) : 0;

        resolve({
          totalQuestions,
          totalCorrect: row.totalCorrect || 0,
          totalIncorrect: row.totalIncorrect || 0,
          accuracy,
          hfBreakdown: {
            hf1: row.hf1Total || 0,
            hf2: row.hf2Total || 0,
            hf3: row.hf3Total || 0,
            hf4: row.hf4Total || 0
          }
        });
      }
    );
  });
}

// ============================================
// ORAL EXAM OPERATIONS
// ============================================

/**
 * Log oral exam session
 * @param {string} date - ISO date string
 * @param {object} data - { type, duration, questions, correct, incorrect, rating }
 * @returns {Promise<number>} Session ID
 */
function logOralSession(date, data) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO oral_sessions (
        session_date, type, duration_minutes,
        questions_answered, questions_correct, questions_incorrect,
        self_rating
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      date,
      data.type,
      data.duration,
      data.questions || 0,
      data.correct || 0,
      data.incorrect || 0,
      data.rating || null
    ];

    db.run(sql, params, function (err) {
      if (err) {
        console.error('❌ logOralSession failed:', err.message);
        return reject(err);
      }
      console.log(`✅ Oral session logged`);
      resolve(this.lastID);
    });
  });
}

/**
 * Get oral exam stats
 * @returns {Promise<object>}
 */
function getOralStats() {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT 
        COUNT(CASE WHEN type = 'presentation' THEN 1 END) as presentations,
        COUNT(CASE WHEN type = 'fachgespraech' THEN 1 END) as fachgespraeche,
        SUM(questions_answered) as totalQuestions,
        SUM(questions_correct) as totalCorrect,
        SUM(questions_incorrect) as totalIncorrect,
        AVG(self_rating) as avgRating
      FROM oral_sessions`,
      (err, row) => {
        if (err) return reject(err);
        resolve({
          presentations: row.presentations || 0,
          fachgespraeche: row.fachgespraeche || 0,
          totalQuestions: row.totalQuestions || 0,
          totalCorrect: row.totalCorrect || 0,
          totalIncorrect: row.totalIncorrect || 0,
          readinessScore: row.avgRating ? Math.round(row.avgRating * 10) / 10 : 0
        });
      }
    );
  });
}

// ============================================
// GENERAL STATS & HISTORY
// ============================================

/**
 * Get total study hours
 * @returns {Promise<number>}
 */
function getTotalStudyHours() {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT SUM(duration_minutes) as total FROM oral_sessions`,
      (err, row) => {
        if (err) return reject(err);
        resolve((row.total || 0) / 60);
      }
    );
  });
}

/**
 * Log daily activity
 * @param {string} date - ISO date string
 * @returns {Promise<boolean>}
 */
function logDailyActivity(date) {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT OR REPLACE INTO daily_logs (log_date, has_activity) VALUES (?, 1)`,
      [date],
      (err) => {
        if (err) return reject(err);
        resolve(true);
      }
    );
  });
}

/**
 * Calculate study streak
 * @returns {Promise<number>}
 */
function getStudyStreak() {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT log_date FROM daily_logs WHERE has_activity = 1 ORDER BY log_date DESC`,
      (err, rows) => {
        if (err) return reject(err);
        if (rows.length === 0) return resolve(0);

        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        for (let row of rows) {
          const logDate = new Date(row.log_date);
          const diffDays = Math.floor((currentDate - logDate) / (1000 * 60 * 60 * 24));

          if (diffDays === streak) {
            streak++;
          } else {
            break;
          }
        }
        resolve(streak);
      }
    );
  });
}

/**
 * Get all history (combined sessions)
 * @returns {Promise<array>}
 */
function getHistory() {
  return new Promise((resolve, reject) => {
    const history = [];

    // Get flashcard sessions
    db.all(
      `SELECT 
        session_date as date,
        cards_reviewed as reviews,
        cards_correct as correct
      FROM flashcard_sessions
      ORDER BY session_date DESC`,
      (err, flashcardRows) => {
        if (err) return reject(err);

        flashcardRows.forEach(row => {
          history.push({
            date: row.date,
            type: 'Karteikarten',
            details: `${row.reviews} überprüft, ${Math.round((row.correct / row.reviews) * 100)}% korrekt`
          });
        });

        // Get MC sessions
        db.all(
          `SELECT 
            session_date as date,
            (hf1_correct + hf2_correct + hf3_correct + hf4_correct + hf1_incorrect + hf2_incorrect + hf3_incorrect + hf4_incorrect) as total,
            (hf1_correct + hf2_correct + hf3_correct + hf4_correct) as correct
          FROM mc_sessions`,
          (err2, mcRows) => {
            if (err2) return reject(err2);

            mcRows.forEach(row => {
              history.push({
                date: row.date,
                type: 'MC-Fragen',
                details: `${row.total} Fragen, ${Math.round((row.correct / row.total) * 100)}% Genauigkeit`
              });
            });

            // Get oral sessions
            db.all(
              `SELECT 
                session_date as date,
                type,
                duration_minutes,
                questions_answered
              FROM oral_sessions`,
              (err3, oralRows) => {
                if (err3) return reject(err3);

                oralRows.forEach(row => {
                  history.push({
                    date: row.date,
                    type: 'Mündliche Prüfung',
                    details: `${row.type === 'presentation' ? 'Präsentation' : 'Fachgespräch'}, ${row.duration_minutes} Min.`
                  });
                });

                // Sort by date descending
                history.sort((a, b) => new Date(b.date) - new Date(a.date));
                resolve(history);
              }
            );
          }
        );
      }
    );
  });
}

/**
 * Check if today has logged activity
 * @returns {Promise<boolean>}
 */
function hasTodayActivity() {
  return new Promise((resolve, reject) => {
    const today = new Date().toISOString().split('T')[0];
    db.get(
      `SELECT has_activity FROM daily_logs WHERE log_date = ?`,
      [today],
      (err, row) => {
        if (err) return reject(err);
        resolve(row ? row.has_activity === 1 : false);
      }
    );
  });
}

// ============================================
// Module Exports
// ============================================
module.exports = {
  // Flashcards
  createFlashcards,
  logFlashcardReviews,
  getFlashcardStats,
  validateCardIds,
  
  // MC
  logMCSession,
  getMCStats,
  
  // Oral
  logOralSession,
  getOralStats,
  
  // General
  getTotalStudyHours,
  logDailyActivity,
  getStudyStreak,
  getHistory,
  hasTodayActivity
};
