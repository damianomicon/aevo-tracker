// ============================================
// AEVO Tracker - Preload Script
// ============================================
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  invoke: (channel, data) => {
    const allowedChannels = [
      'db:logFlashcards',
      'db:getFlashcardStats',
      'db:logMC',
      'db:getMCStats',
      'db:logOral',
      'db:getOralStats',
      'db:getDashboardStats',
      'db:getHistory'
    ];

    if (allowedChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, data);
    }

    console.error(`Channel '${channel}' not allowed`);
    return null;
  },
});
