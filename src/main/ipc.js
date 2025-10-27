// ============================================
// AEVO Tracker - IPC Handlers (Safe serialization)
// ============================================

const { ipcMain } = require('electron');
const { logSession, getStats } = require('../database/queries');

ipcMain.handle('db:logSession', async (event, { type, duration }) => {
  try {
    const id = await logSession(type, duration);
    // Only return a simple number, not any DB object!
    return { success: true, id: id || null };
  } catch (err) {
    return { success: false, error: err.message || String(err) };
  }
});

ipcMain.handle('db:getStats', async () => {
  try {
    const stats = await getStats();
    // Only pure JSON objects!
    return { success: true, data: JSON.parse(JSON.stringify(stats)) };
  } catch (err) {
    return { success: false, error: err.message || String(err) };
  }
});
