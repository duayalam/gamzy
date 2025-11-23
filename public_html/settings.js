// Elementos del DOM
const appNameInput = document.getElementById('appName');
const logoUrlInput = document.getElementById('logoUrl');
const gameMinutesInput = document.getElementById('gameMinutes');
const validationUrlInput = document.getElementById('validationUrl');
const consumeCodeUrlInput = document.getElementById('consumeCodeUrl');
const apiTokenInput = document.getElementById('apiToken');
const minCodeLengthInput = document.getElementById('minCodeLength');
const settingsPasswordInput = document.getElementById('settingsPassword');
const showDevToolsInput = document.getElementById('showDevTools');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');
const statusMessage = document.getElementById('statusMessage');
const checkUpdatesBtn = document.getElementById('checkUpdatesBtn');
const updateStatus = document.getElementById('updateStatus');
const currentVersion = document.getElementById('current-version');

// Cargar configuración al iniciar
window.addEventListener('DOMContentLoaded', async () => {
  console.log('Cargando configuración...');
  await loadConfiguration();
  await loadAppVersion();
});

// Cargar configuración
async function loadConfiguration() {
  try {
    if (window.electronAPI && window.electronAPI.getConfig) {
      const config = await window.electronAPI.getConfig();
      console.log('Configuración cargada:', config);
      
      // Llenar los campos
      appNameInput.value = config.appName || '';
      logoUrlInput.value = config.logoUrl || '';
      gameMinutesInput.value = config.gameMinutes || 1;
      validationUrlInput.value = config.validationUrl || '';
      consumeCodeUrlInput.value = config.consumeCodeUrl || '';
      apiTokenInput.value = config.apiToken || '';
      minCodeLengthInput.value = config.minCodeLength || 4;
      settingsPasswordInput.value = config.settingsPassword || '';
      showDevToolsInput.checked = config.showDevTools || false;
    } else {
      console.error('electronAPI no disponible');
      showMessage('Error: No se puede conectar con la aplicación', 'error');
    }
  } catch (error) {
    console.error('Error cargando configuración:', error);
    showMessage('Error al cargar configuración', 'error');
  }
}

// Guardar configuración
saveBtn.addEventListener('click', async () => {
  try {
    // Validar campos
    if (!appNameInput.value.trim()) {
      showMessage('❌ El nombre de la aplicación es requerido', 'error');
      return;
    }

    if (gameMinutesInput.value < 1) {
      showMessage('❌ Los minutos deben ser al menos 1', 'error');
      return;
    }

    if (minCodeLengthInput.value < 1) {
      showMessage('❌ La longitud mínima debe ser al menos 1', 'error');
      return;
    }

    // Preparar datos
    const newConfig = {
      appName: appNameInput.value.trim(),
      logoUrl: logoUrlInput.value.trim(),
      gameMinutes: parseInt(gameMinutesInput.value),
      validationUrl: validationUrlInput.value.trim(),
      consumeCodeUrl: consumeCodeUrlInput.value.trim(),
      apiToken: apiTokenInput.value.trim(),
      minCodeLength: parseInt(minCodeLengthInput.value),
      settingsPassword: settingsPasswordInput.value || 'admin123',
      showDevTools: showDevToolsInput.checked
    };

    console.log('Guardando configuración:', newConfig);

    // Guardar
    if (window.electronAPI && window.electronAPI.saveConfig) {
      const result = await window.electronAPI.saveConfig(newConfig);
      
      if (result.success) {
        showMessage('✅ Configuración guardada exitosamente. Reinicia la app para aplicar cambios.', 'success');
        
        // Cerrar ventana después de 2 segundos
        setTimeout(() => {
          window.close();
        }, 2000);
      } else {
        showMessage('❌ Error al guardar la configuración', 'error');
      }
    }
  } catch (error) {
    console.error('Error guardando configuración:', error);
    showMessage('❌ Error al guardar: ' + error.message, 'error');
  }
});

// Cancelar
cancelBtn.addEventListener('click', () => {
  window.close();
});

// Mostrar mensaje de estado
function showMessage(message, type = 'info') {
  statusMessage.classList.remove('hidden');
  
  if (type === 'success') {
    statusMessage.className = 'mb-4 bg-green-50 border-2 border-green-300 text-green-700 rounded-xl p-4';
  } else if (type === 'error') {
    statusMessage.className = 'mb-4 bg-red-50 border-2 border-red-300 text-red-700 rounded-xl p-4';
  } else {
    statusMessage.className = 'mb-4 bg-blue-50 border-2 border-blue-300 text-blue-700 rounded-xl p-4';
  }
  
  statusMessage.textContent = message;
  
  // Auto-ocultar después de 5 segundos (excepto para éxito)
  if (type !== 'success') {
    setTimeout(() => {
      statusMessage.classList.add('hidden');
    }, 5000);
  }
}

// Prevenir cierre accidental con Escape
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    e.preventDefault();
    if (confirm('¿Cerrar sin guardar?')) {
      window.close();
    }
  }
});

// Cargar versión de la aplicación
async function loadAppVersion() {
  try {
    if (window.electronAPI && window.electronAPI.getAppVersion) {
      const version = await window.electronAPI.getAppVersion();
      if (currentVersion) {
        currentVersion.textContent = version;
      }
    }
  } catch (error) {
    console.error('Error cargando versión:', error);
  }
}

// Buscar actualizaciones
if (checkUpdatesBtn) {
  checkUpdatesBtn.addEventListener('click', async () => {
    try {
      checkUpdatesBtn.disabled = true;
      checkUpdatesBtn.textContent = '🔍 Buscando...';
      
      showUpdateStatus('Buscando actualizaciones...', 'info');
      
      if (window.electronAPI && window.electronAPI.checkForUpdates) {
        await window.electronAPI.checkForUpdates();
      } else {
        showUpdateStatus('❌ Sistema de actualizaciones no disponible', 'error');
      }
    } catch (error) {
      console.error('Error buscando actualizaciones:', error);
      showUpdateStatus('❌ Error al buscar actualizaciones', 'error');
    } finally {
      checkUpdatesBtn.disabled = false;
      checkUpdatesBtn.textContent = '🔍 Buscar Actualizaciones';
    }
  });
}

// Escuchar eventos de actualización
if (window.electronAPI) {
  // Actualización disponible
  if (window.electronAPI.onUpdateAvailable) {
    window.electronAPI.onUpdateAvailable((info) => {
      showUpdateStatus(`✅ Nueva versión ${info.version} disponible. Descargando...`, 'success');
    });
  }
  
  // No hay actualizaciones
  if (window.electronAPI.onUpdateNotAvailable) {
    window.electronAPI.onUpdateNotAvailable(() => {
      showUpdateStatus('✅ Ya tienes la última versión', 'success');
    });
  }
  
  // Progreso de descarga
  if (window.electronAPI.onDownloadProgress) {
    window.electronAPI.onDownloadProgress((progress) => {
      showUpdateStatus(`⬇️ Descargando actualización... ${Math.round(progress.percent)}%`, 'info');
    });
  }
  
  // Actualización descargada
  if (window.electronAPI.onUpdateDownloaded) {
    window.electronAPI.onUpdateDownloaded((info) => {
      showUpdateStatus(`✅ Versión ${info.version} descargada. Se instalará al reiniciar la aplicación.`, 'success');
    });
  }
  
  // Error en actualización
  if (window.electronAPI.onUpdateError) {
    window.electronAPI.onUpdateError((error) => {
      showUpdateStatus(`❌ Error: ${error}`, 'error');
    });
  }
}

// Mostrar estado de actualización
function showUpdateStatus(message, type = 'info') {
  if (!updateStatus) return;
  
  updateStatus.classList.remove('hidden');
  
  if (type === 'success') {
    updateStatus.className = 'p-4 rounded-xl bg-green-50 border-2 border-green-300 text-green-700';
  } else if (type === 'error') {
    updateStatus.className = 'p-4 rounded-xl bg-red-50 border-2 border-red-300 text-red-700';
  } else {
    updateStatus.className = 'p-4 rounded-xl bg-blue-50 border-2 border-blue-300 text-blue-700';
  }
  
  updateStatus.textContent = message;
}

