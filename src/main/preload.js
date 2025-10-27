// ============================================
// AEVO Tracker - Preload Script
// ============================================
// Purpose: Secure bridge between main process and renderer
// Modularity: Defines exactly what renderer.js is allowed to call

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  invoke: (channel, data) => {
    const allowedChannels = [
      'db:logSession',
      'db:getStats',
    ];

    if (allowedChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, data);
    }

    console.error(`Channel '${channel}' not allowed`);
    return null;
  },
});
