const { contextBridge, ipcRenderer } = require('electron')

// Exponer APIs seguras al renderer
contextBridge.exposeInMainWorld('electronAPI', {
  // Notificar al proceso principal cuando se escanea una tarjeta
  cardScanned: (cardData) => ipcRenderer.send('card-scanned', cardData),
  
  // Recibir notificaciones del proceso principal
  onMinimizeWindow: (callback) => ipcRenderer.on('minimize-window', callback),
  onMaximizeWindow: (callback) => ipcRenderer.on('maximize-window', callback),
  onConfigLoaded: (callback) => ipcRenderer.on('config-loaded', (event, config) => callback(config)),
  
  // Obtener información de la ventana
  getWindowState: () => ipcRenderer.invoke('get-window-state'),
  
  // APIs de configuración
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  verifyPassword: (password) => ipcRenderer.invoke('verify-password', password),
  openSettings: () => ipcRenderer.send('open-settings'),
  
  // APIs de actualización
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  onUpdateAvailable: (callback) => ipcRenderer.on('update-available', (event, info) => callback(info)),
  onUpdateNotAvailable: (callback) => ipcRenderer.on('update-not-available', callback),
  onDownloadProgress: (callback) => ipcRenderer.on('download-progress', (event, progress) => callback(progress)),
  onUpdateDownloaded: (callback) => ipcRenderer.on('update-downloaded', (event, info) => callback(info)),
  onUpdateError: (callback) => ipcRenderer.on('update-error', (event, error) => callback(error))
})

