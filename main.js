const { app, BrowserWindow, ipcMain } = require('electron/main')
const path = require('node:path')
const fs = require('fs')
const { autoUpdater } = require('electron-updater')

let mainWindow = null
let settingsWindow = null
let gameTimer = null
let config = {}

// Cargar configuración
function loadConfig() {
  const configPath = path.join(__dirname, 'config.json')
  try {
    if (fs.existsSync(configPath)) {
      const data = fs.readFileSync(configPath, 'utf8')
      config = JSON.parse(data)
      console.log('✅ Configuración cargada:', config)
    } else {
      // Crear configuración por defecto
      config = {
        appName: 'GAMZY',
        logoUrl: '',
        gameMinutes: 1,
        validationUrl: '',
        consumeCodeUrl: '',
        apiToken: '',
        settingsPassword: 'admin123',
        minCodeLength: 4,
        showDevTools: true
      }
      saveConfig()
    }
  } catch (error) {
    console.error('❌ Error cargando configuración:', error)
    config = {
      appName: 'GAMZY',
      logoUrl: '',
      gameMinutes: 1,
      validationUrl: '',
      consumeCodeUrl: '',
      apiToken: '',
      settingsPassword: 'admin123',
      minCodeLength: 4,
      showDevTools: true
    }
  }
  return config
}

// Guardar configuración
function saveConfig() {
  const configPath = path.join(__dirname, 'config.json')
  try {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8')
    console.log('✅ Configuración guardada')
    return true
  } catch (error) {
    console.error('❌ Error guardando configuración:', error)
    return false
  }
}

function createWindow () {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 800,
    minHeight: 600,
    frame: true,
    closable: false, // Desactivar botón de cerrar
    fullscreen: true, // Pantalla completa
    kiosk: true, // Modo kiosco (no se puede salir de pantalla completa)
    icon: path.join(__dirname, 'icon.png'), // Icono de la aplicación
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  mainWindow.loadFile('public_html/index.html')
  
  // Abrir DevTools si está habilitado en configuración
  if (config.showDevTools) {
    mainWindow.webContents.openDevTools()
  }
  
  // Enviar configuración al renderer cuando esté listo
  mainWindow.webContents.on('did-finish-load', () => {
    mainWindow.webContents.send('config-loaded', config)
  })
  
  // Asegurar que se abra en pantalla completa
  mainWindow.setFullScreen(true)

  // Prevenir que la ventana se cierre completamente
  mainWindow.on('close', (event) => {
    event.preventDefault()
    mainWindow.minimize()
    return false
  })

  // Prevenir que salgan de pantalla completa
  mainWindow.on('leave-full-screen', () => {
    mainWindow.setFullScreen(true)
  })

  // Manejar el evento de minimizar
  mainWindow.on('minimize', () => {
    console.log('Ventana minimizada')
    mainWindow.webContents.send('minimize-window')
  })

  // Manejar el evento de restaurar
  mainWindow.on('restore', () => {
    console.log('Ventana restaurada')
    mainWindow.webContents.send('maximize-window')
  })
}

// Crear ventana de configuración
function createSettingsWindow() {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.focus()
    return
  }

  settingsWindow = new BrowserWindow({
    width: 900,
    height: 800,
    parent: mainWindow,
    modal: false,
    icon: path.join(__dirname, 'icon.png'), // Icono de la ventana de configuración
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  // Quitar menú de la ventana
  settingsWindow.removeMenu()

  settingsWindow.loadFile('public_html/settings.html')
  
  settingsWindow.on('closed', () => {
    settingsWindow = null
  })
}

// Escuchar cuando se escanea una tarjeta
ipcMain.on('card-scanned', (event, cardData) => {
  console.log('✅ Tarjeta escaneada en proceso principal:', cardData)
  
  // Minimizar la ventana después de un breve delay
  setTimeout(() => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      console.log('⬇️ Minimizando ventana...')
      mainWindow.minimize()
      console.log('✅ Ventana minimizada')
    }
  }, 2000) // 2 segundos para ver el mensaje de éxito

  // Configurar timer para restaurar la ventana después de 1 minuto
  if (gameTimer) {
    clearTimeout(gameTimer)
    console.log('⏱️ Timer anterior cancelado')
  }
  
  console.log('⏱️ Iniciando timer de 60 segundos...')

  const gameTimeMs = (config.gameMinutes || 1) * 60 * 1000
  console.log(`⏱️ Tiempo configurado: ${config.gameMinutes} minutos (${gameTimeMs}ms)`)
  
  gameTimer = setTimeout(() => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      console.log('Tiempo terminado - Restaurando ventana...')
      mainWindow.restore()
      mainWindow.setFullScreen(true) // Volver a pantalla completa
      mainWindow.show()
      mainWindow.moveTop() // Mover al frente
      mainWindow.setAlwaysOnTop(true)
      setTimeout(() => {
        mainWindow.setAlwaysOnTop(false)
      }, 100)
      mainWindow.focus()
      mainWindow.focusOnWebView()
      
      // Notificar al renderer para que restaure el foco del input
      setTimeout(() => {
        mainWindow.webContents.send('maximize-window')
        console.log('Ventana restaurada y foco enviado')
      }, 200)
    }
  }, gameTimeMs)
})

// Obtener estado de la ventana
ipcMain.handle('get-window-state', () => {
  if (mainWindow) {
    return {
      isMinimized: mainWindow.isMinimized(),
      isFocused: mainWindow.isFocused()
    }
  }
  return null
})

// Handlers de configuración
ipcMain.handle('get-config', () => {
  return config
})

ipcMain.handle('save-config', (event, newConfig) => {
  config = { ...config, ...newConfig }
  const success = saveConfig()
  
  // Notificar a la ventana principal que la config cambió
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('config-loaded', config)
  }
  
  return { success, config }
})

ipcMain.handle('verify-password', (event, password) => {
  return password === config.settingsPassword
})

ipcMain.on('open-settings', () => {
  createSettingsWindow()
})

// Handlers de actualización
ipcMain.handle('get-app-version', () => {
  return app.getVersion()
})

ipcMain.handle('check-for-updates', async () => {
  try {
    return await autoUpdater.checkForUpdates()
  } catch (error) {
    console.error('Error checking for updates:', error)
    throw error
  }
})

app.whenReady().then(() => {
  loadConfig()
  createWindow()
  
  // Configurar auto-actualización
  setupAutoUpdater()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

// Configurar sistema de auto-actualización
function setupAutoUpdater() {
  // Configurar para desarrollo (opcional)
  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = true
  
  // Eventos del auto-updater
  autoUpdater.on('checking-for-update', () => {
    console.log('🔍 Buscando actualizaciones...')
  })
  
  autoUpdater.on('update-available', (info) => {
    console.log('✅ Actualización disponible:', info.version)
    
    // Enviar evento a las ventanas
    sendToAllWindows('update-available', info)
    
    // Preguntar al usuario si quiere actualizar
    const { dialog } = require('electron')
    const targetWindow = mainWindow && !mainWindow.isDestroyed() ? mainWindow : null
    
    if (targetWindow) {
      dialog.showMessageBox(targetWindow, {
        type: 'info',
        title: 'Actualización Disponible',
        message: `Nueva versión ${info.version} disponible. ¿Descargar ahora?`,
        buttons: ['Sí', 'Después'],
        defaultId: 0
      }).then(result => {
        if (result.response === 0) {
          autoUpdater.downloadUpdate()
        }
      })
    }
  })
  
  autoUpdater.on('update-not-available', (info) => {
    console.log('✅ Aplicación actualizada. Versión:', info.version)
    sendToAllWindows('update-not-available', info)
  })
  
  autoUpdater.on('download-progress', (progressObj) => {
    console.log(`⬇️ Descargando... ${Math.round(progressObj.percent)}%`)
    sendToAllWindows('download-progress', progressObj)
  })
  
  autoUpdater.on('update-downloaded', (info) => {
    console.log('✅ Actualización descargada')
    
    // Enviar evento a las ventanas
    sendToAllWindows('update-downloaded', info)
    
    // Notificar al usuario
    const { dialog } = require('electron')
    const targetWindow = mainWindow && !mainWindow.isDestroyed() ? mainWindow : null
    
    if (targetWindow) {
      dialog.showMessageBox(targetWindow, {
        type: 'info',
        title: 'Actualización Lista',
        message: `Versión ${info.version} descargada. Se instalará al cerrar la aplicación.`,
        buttons: ['Reiniciar Ahora', 'Después'],
        defaultId: 0
      }).then(result => {
        if (result.response === 0) {
          autoUpdater.quitAndInstall()
        }
      })
    }
  })
  
  autoUpdater.on('error', (err) => {
    console.error('❌ Error en actualización:', err)
    sendToAllWindows('update-error', err.message)
  })
  
  // Buscar actualizaciones al iniciar (después de 3 segundos)
  setTimeout(() => {
    console.log('🔍 Verificando actualizaciones automáticamente...')
    autoUpdater.checkForUpdates()
  }, 3000)
}

// Función helper para enviar eventos a todas las ventanas
function sendToAllWindows(channel, data) {
  // Enviar a ventana principal
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, data)
  }
  
  // Enviar a ventana de configuración
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.webContents.send(channel, data)
  }
}

// Prevenir que la app se cierre en Windows/Linux
app.on('window-all-closed', (e) => {
  e.preventDefault()
  // No hacer nada, mantener la app corriendo
})

// Permitir cerrar la app solo desde el menú de la bandeja o task manager
// Si quieres agregar una forma de cerrar con contraseña, puedes hacerlo aquí