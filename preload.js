const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('reader', {
  openFile: () => ipcRenderer.invoke('open-file'),
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  closeWindow: () => ipcRenderer.send('window-close'),
  setAlwaysOnTop: (flag) => ipcRenderer.send('set-always-on-top', flag),
  setOpacity: (opacity) => ipcRenderer.send('set-opacity', opacity),
  getWindowState: () => ipcRenderer.invoke('get-window-state'),
});
