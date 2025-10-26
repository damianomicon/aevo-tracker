// ============================================
// AEVO Tracker - IPC Handlers
// ============================================
// Purpose: Expose safe async database actions to renderer
// Modularity: One layer between main process and UI

const { ipcMain } = require('electron');
const { logSession, getStats } = require('../database/queries');

ipcMain.handle('db:logSession', async (event, { type, duration }) => {
  try {
    const id = logSession(type, duration);
    return { success: true, id };
  } catch (err) {
    console.error('❌ DB logSession error:', err);
    return { success: false, error: err.message };
  }
});

ipcMain.handle('db:getStats', async () => {
  try {
    const stats = getStats();
    return { success: true, data: stats };
  } catch (err) {
    console.error('❌ DB getStats error:', err);
    return { success: false, error: err.message };
  }
});
