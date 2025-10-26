// ============================================
// AEVO Tracker - Electron Main Process
// ============================================
// Purpose: Create and manage the window, handle OS events
// Modularity: Only window management here, IPC handlers in ipc.js

require('./ipc'); // keep this here

const { app, BrowserWindow } = require('electron');
const path = require('path');

// Import electron-is-dev safely (async before window creation)
let isDev = false;
async function loadDevFlag() {
  const module = await import('electron-is-dev');
  isDev = module.default;
}
loadDevFlag();

let mainWindow;

/**
 * Create the Electron window
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '../assets/icon.png'),
  });

  const startUrl = isDev
    ? 'http://localhost:3000'
    : `file://${path.join(__dirname, '../renderer/index.html')}`;

  mainWindow.loadURL(startUrl);

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});
