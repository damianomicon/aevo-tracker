// ============================================
// AEVO Tracker - Helper Functions
// ============================================
// Purpose: Reusable utilities to avoid code duplication
// Modularity: Functions used by main.js, ipc.js, and renderer.js

const { EXAM_DATE, RETENTION_THRESHOLDS, COLORS } = require('./constants');

/**
 * Calculate days, hours, minutes, seconds until exam
 * @returns {Object} { days, hours, minutes, seconds }
 */
function getTimeUntilExam() {
  const now = new Date();
  const diff = EXAM_DATE - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { days, hours, minutes, seconds };
}

/**
 * Get color for countdown timer based on days remaining
 * @param {number} days - Days until exam
 * @returns {string} Hex color value
 */
function getCountdownColor(days) {
  if (days > 30) return COLORS.success;  // Green
  if (days > 15) return COLORS.warning;  // Yellow
  return COLORS.danger;                  // Red
}

/**
 * Get color for retention rate
 * @param {number} retentionRate - Percentage (0-100)
 * @returns {string} Hex color value
 */
function getRetentionColor(retentionRate) {
  if (retentionRate >= RETENTION_THRESHOLDS.good) return COLORS.success;
  if (retentionRate >= RETENTION_THRESHOLDS.warning) return COLORS.warning;
  return COLORS.danger;
}

/**
 * Format date to YYYY-MM-DD
 * @param {Date} date - JavaScript Date object
 * @returns {string} Formatted date string
 */
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Generate unique session ID
 * @returns {string} UUID-like identifier
 */
function generateSessionId() {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

module.exports = {
  getTimeUntilExam,
  getCountdownColor,
  getRetentionColor,
  formatDate,
  generateSessionId,
};
