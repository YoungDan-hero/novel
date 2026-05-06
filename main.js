const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    minWidth: 300,
    minHeight: 200,
    frame: false,
    transparent: false,
    resizable: true,
    alwaysOnTop: false,
    backgroundColor: '#1e1e1e',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

// IPC: 打开文件
ipcMain.handle('open-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: '文本文件', extensions: ['txt', 'text', 'log', 'md'] },
      { name: '所有文件', extensions: ['*'] },
    ],
  });

  if (result.canceled || result.filePaths.length === 0) return null;

  const filePath = result.filePaths[0];
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return { filePath, content };
  } catch (err) {
    return { error: err.message };
  }
});

// IPC: 窗口控制
ipcMain.on('window-minimize', () => mainWindow.minimize());
ipcMain.on('window-close', () => mainWindow.close());

// IPC: 置顶
ipcMain.on('set-always-on-top', (_, flag) => {
  mainWindow.setAlwaysOnTop(flag);
});

// IPC: 透明度 (macOS)
ipcMain.on('set-opacity', (_, opacity) => {
  mainWindow.setOpacity(opacity);
});

// IPC: 获取窗口状态
ipcMain.handle('get-window-state', () => {
  return {
    isAlwaysOnTop: mainWindow.isAlwaysOnTop(),
    opacity: mainWindow.getOpacity(),
  };
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});
