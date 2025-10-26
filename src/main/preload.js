// ============================================
// AEVO Tracker - Preload Script
// ============================================
// Purpose: Secure bridge between main process and renderer
// Modularity: Defines exactly what renderer.js is allowed to call

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // IPC calls that renderer.js can safely make
  invoke: (channel, data) => {
    // Whitelist of allowed channels
    const allowedChannels = [
      'db:init',
      'db:getStats',
      'session:log',
      'countdown:update',
    ];

    if (allowedChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, data);
    }

    console.error(`Channel '${channel}' not allowed`);
    return null;
  },

  // Listen to events from main process
  on: (channel, callback) => {
    const allowedChannels = ['countdown:tick'];

    if (allowedChannels.includes(channel)) {
      ipcRenderer.on(channel, (event, data) => callback(data));
    }
  },
});
