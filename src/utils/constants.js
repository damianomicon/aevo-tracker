// ============================================
// AEVO Tracker - Global Constants
// ============================================
// Purpose: Centralized constants to avoid "magic numbers" scattered in code
// Modularity: Change values here, reflects everywhere instantly

// Exam Target Date
const EXAM_DATE = new Date('2026-01-07T00:00:00Z');

// Color Coding (HEX values)
const COLORS = {
  success: '#10b981',   // Green ✅
  warning: '#f59e0b',   // Yellow ⚠️
  danger: '#ef4444',    // Red ❌
  primary: '#1e3a8a',   // Dark Blue
  light: '#f3f4f6',     // Light Gray
};

// MC Handlungsfeld Targets
const MC_TARGETS = {
  HF1: { min: 75, max: 100, label: 'Grundlagen' },
  HF2: { min: 75, max: 100, label: 'Planung' },
  HF3: { min: 200, max: 250, label: 'Durchführung' },
  HF4: { min: 50, max: 75, label: 'Erfolgskontrolle' },
};

// Spaced Repetition Intervals (days)
const SR_INTERVALS = [1, 3, 7, 14, 30];

// Retention Rate Color Thresholds
const RETENTION_THRESHOLDS = {
  good: 70,    // ≥70% = Green
  warning: 50, // 50-69% = Yellow
  bad: 0,      // <50% = Red
};

// Study Targets
const STUDY_TARGETS = {
  totalHours: 100,
  daysToExam: 73, // Approximately
};

// Database paths (relative to app root)
const DB_PATH = 'data/aevo.db';

module.exports = {
  EXAM_DATE,
  COLORS,
  MC_TARGETS,
  SR_INTERVALS,
  RETENTION_THRESHOLDS,
  STUDY_TARGETS,
  DB_PATH,
};
