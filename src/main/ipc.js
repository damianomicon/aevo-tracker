// ============================================
// AEVO Tracker - IPC Handlers (Safe serialization)
// ============================================
const { ipcMain } = require('electron');
const {
  createFlashcards,
  logFlashcardReviews,
  getFlashcardStats,
  validateCardIds,
  logMCSession,
  getMCStats,
  logOralSession,
  getOralStats,
  getTotalStudyHours,
  logDailyActivity,
  getStudyStreak,
  getHistory,
  hasTodayActivity
} = require('../database/queries');

// ============================================
// FLASHCARD HANDLERS
// ============================================

ipcMain.handle('db:logFlashcards', async (event, { date, cardsCreated, correctIds, incorrectIds }) => {
  try {
    // STEP 1: Create new cards FIRST (if specified)
    if (cardsCreated > 0) {
      await createFlashcards(date, cardsCreated);
    }

    // STEP 2: NOW validate card IDs (after new cards are created)
    const allIds = [...correctIds, ...incorrectIds];
    if (allIds.length > 0) {
      const validation = await validateCardIds(allIds);
      if (!validation.valid) {
        return { 
          success: false, 
          error: `Invalid card IDs: ${validation.invalidIds.join(', ')} (max: ${validation.maxId})` 
        };
      }

      // Check for duplicates
      const duplicates = correctIds.filter(id => incorrectIds.includes(id));
      if (duplicates.length > 0) {
        return { 
          success: false, 
          error: `Duplicate card IDs: ${duplicates.join(', ')}` 
        };
      }

      // STEP 3: Log reviews
      await logFlashcardReviews(date, correctIds, incorrectIds);
    }

    // STEP 4: Log daily activity
    await logDailyActivity(date);

    return { success: true };
  } catch (err) {
    return { success: false, error: err.message || String(err) };
  }
});


ipcMain.handle('db:getFlashcardStats', async () => {
  try {
    const stats = await getFlashcardStats();
    return { success: true, data: stats };
  } catch (err) {
    return { success: false, error: err.message || String(err) };
  }
});

// ============================================
// MC HANDLERS
// ============================================

ipcMain.handle('db:logMC', async (event, { date, data }) => {
  try {
    await logMCSession(date, data);
    await logDailyActivity(date);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message || String(err) };
  }
});

ipcMain.handle('db:getMCStats', async () => {
  try {
    const stats = await getMCStats();
    return { success: true, data: stats };
  } catch (err) {
    return { success: false, error: err.message || String(err) };
  }
});

// ============================================
// ORAL EXAM HANDLERS
// ============================================

ipcMain.handle('db:logOral', async (event, { date, data }) => {
  try {
    await logOralSession(date, data);
    await logDailyActivity(date);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message || String(err) };
  }
});

ipcMain.handle('db:getOralStats', async () => {
  try {
    const stats = await getOralStats();
    return { success: true, data: stats };
  } catch (err) {
    return { success: false, error: err.message || String(err) };
  }
});

// ============================================
// GENERAL HANDLERS
// ============================================

ipcMain.handle('db:getDashboardStats', async () => {
  try {
    const flashcardStats = await getFlashcardStats();
    const mcStats = await getMCStats();
    const oralStats = await getOralStats();
    const totalHours = await getTotalStudyHours();
    const streak = await getStudyStreak();
    const todayLogged = await hasTodayActivity();

    return {
      success: true,
      data: {
        flashcards: flashcardStats,
        mc: mcStats,
        oral: oralStats,
        totalHours,
        streak,
        todayLogged
      }
    };
  } catch (err) {
    return { success: false, error: err.message || String(err) };
  }
});

ipcMain.handle('db:getHistory', async () => {
  try {
    const history = await getHistory();
    return { success: true, data: history };
  } catch (err) {
    return { success: false, error: err.message || String(err) };
  }
});
