// Estados de la aplicación
let gameTimer = null;
let remainingTime = 60;
let GAME_DURATION = 60; // Será sobrescrito por la configuración
let config = {};

// Elementos del DOM
const cardInput = document.getElementById('card-input');
const scanState = document.getElementById('scan-state');
const successState = document.getElementById('success-state');
const timerDisplay = document.getElementById('timer');
const appTitle = document.getElementById('app-title');
const appName = document.getElementById('app-name');
const defaultLogo = document.getElementById('default-logo');
const customLogo = document.getElementById('custom-logo');
const settingsBtn = document.getElementById('settings-btn');
const passwordModal = document.getElementById('password-modal');
const passwordInput = document.getElementById('password-input');
const passwordSubmit = document.getElementById('password-submit');
const passwordCancel = document.getElementById('password-cancel');
const passwordError = document.getElementById('password-error');

// Cargar configuración al iniciar
window.addEventListener('DOMContentLoaded', async () => {
  // Cargar configuración
  await loadConfig();
  
  focusInput();
  
  // Mantener el foco en el input siempre (excepto si el modal está abierto)
  document.addEventListener('click', (e) => {
    // No enfocar si se hizo clic en el modal o sus elementos
    if (passwordModal && !passwordModal.classList.contains('hidden')) {
      return;
    }
    focusInput();
  });
  
  document.addEventListener('blur', (e) => {
    // No enfocar si el modal está abierto
    if (passwordModal && !passwordModal.classList.contains('hidden')) {
      return;
    }
    focusInput();
  }, true);
  
  // Re-enfocar cada 100ms por si acaso
  setInterval(focusInput, 100);
  
  // Botón de configuración
  if (settingsBtn) {
    settingsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openSettingsWithPassword();
    });
  }
  
  // Eventos del modal de contraseña
  if (passwordSubmit) {
    passwordSubmit.addEventListener('click', (e) => {
      e.stopPropagation();
      verifyPasswordAndOpen();
    });
  }
  
  if (passwordCancel) {
    passwordCancel.addEventListener('click', (e) => {
      e.stopPropagation();
      closePasswordModal();
    });
  }
  
  if (passwordInput) {
    // Prevenir que el click en el input propague y active otros eventos
    passwordInput.addEventListener('click', (e) => {
      e.stopPropagation();
    });
    
    passwordInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        verifyPasswordAndOpen();
      }
    });
    
    // Mantener foco en el input de contraseña
    passwordInput.addEventListener('blur', (e) => {
      if (passwordModal && !passwordModal.classList.contains('hidden')) {
        setTimeout(() => {
          passwordInput.focus();
        }, 10);
      }
    });
  }
  
  // Cerrar modal con click fuera
  if (passwordModal) {
    passwordModal.addEventListener('click', (e) => {
      // Cerrar si hace clic fuera del contenido
      if (e.target === passwordModal) {
        closePasswordModal();
      }
    });
    
    // Prevenir propagación de clicks dentro del modal
    const modalContent = passwordModal.querySelector('.bg-gray-800\\/90');
    if (modalContent) {
      modalContent.addEventListener('click', (e) => {
        e.stopPropagation();
      });
    }
  }
});

// Cargar configuración
async function loadConfig() {
  try {
    if (window.electronAPI && window.electronAPI.getConfig) {
      config = await window.electronAPI.getConfig();
      console.log('✅ Configuración cargada:', config);
      applyConfig();
    }
  } catch (error) {
    console.error('❌ Error cargando configuración:', error);
  }
}

// Aplicar configuración a la interfaz
function applyConfig() {
  // Aplicar nombre de la app
  if (config.appName) {
    appTitle.textContent = config.appName;
    appName.textContent = config.appName;
  }
  
  // Aplicar logo personalizado (SOLO en el logo central, NO en el header)
  if (config.logoUrl) {
    customLogo.src = config.logoUrl;
    customLogo.classList.remove('hidden');
    defaultLogo.classList.add('hidden');
  } else {
    customLogo.classList.add('hidden');
    defaultLogo.classList.remove('hidden');
  }
  
  // El icono del header SIEMPRE es icon.png (no se cambia)
  
  // Aplicar duración del juego
  if (config.gameMinutes) {
    GAME_DURATION = config.gameMinutes * 60; // Convertir a segundos
    console.log(`⏱️ Duración del juego: ${config.gameMinutes} minutos`);
  }
}

// Escuchar cambios de configuración
if (window.electronAPI && window.electronAPI.onConfigLoaded) {
  window.electronAPI.onConfigLoaded((newConfig) => {
    console.log('🔄 Configuración actualizada:', newConfig);
    config = newConfig;
    applyConfig();
  });
}

// Función para mantener el foco en el input
function focusInput() {
  // No enfocar si el modal de contraseña está abierto
  if (passwordModal && !passwordModal.classList.contains('hidden')) {
    return;
  }
  
  if (!scanState.classList.contains('hidden')) {
    if (document.activeElement !== cardInput) {
      cardInput.focus();
      console.log('🎯 Foco restaurado al input');
    }
  }
}

// Forzar foco cuando la ventana recupera el foco
window.addEventListener('focus', () => {
  console.log('🪟 Ventana recuperó el foco');
  focusInput();
});

// Forzar foco cuando la página se vuelve visible
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    console.log('👁️ Página visible nuevamente');
    focusInput();
  }
});

// Escuchar el escaneo de la tarjeta
// La mayoría de lectores de código de barras envían Enter automáticamente
cardInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const code = cardInput.value.trim();
    if (code !== '') {
      handleCardScan(code);
    }
    return false;
  }
});

// Manejar el escaneo de tarjeta
async function handleCardScan(cardCode) {
  console.log('Tarjeta escaneada:', cardCode);
  
  // Validar el código
  const isValid = await validateCard(cardCode);
  
  if (isValid) {
    cardInput.value = '';
    showSuccessState();
    startGameSession();
    
    // Consumir el código si hay URL configurada
    if (config.consumeCodeUrl) {
      consumeCode(cardCode);
    }
    
    // Notificar al proceso principal para minimizar después de 2 segundos
    if (window.electronAPI && window.electronAPI.cardScanned) {
      console.log('Enviando evento de tarjeta escaneada al proceso principal...');
      window.electronAPI.cardScanned({
        code: cardCode,
        timestamp: new Date().toISOString()
      });
    } else {
      console.error('electronAPI no está disponible');
    }
  } else {
    // Código inválido - limpiar y esperar nuevo escaneo
    cardInput.value = '';
    showInvalidCardFeedback();
  }
}

// Mostrar feedback de tarjeta inválida
function showInvalidCardFeedback() {
  const scanBox = scanState.querySelector('.relative.bg-gray-800\\/80');
  if (scanBox) {
    scanBox.classList.add('border-red-500');
    setTimeout(() => {
      scanBox.classList.remove('border-red-500');
    }, 1500);
  }
}

// Validar tarjeta
async function validateCard(cardCode) {
  const minLength = config.minCodeLength || 4;
  
  // Validación básica de longitud
  if (cardCode.length < minLength) {
    console.log(`❌ Código muy corto (mínimo ${minLength} caracteres)`);
    return false;
  }
  
  // Si hay URL de validación configurada, validar con API
  if (config.validationUrl) {
    try {
      console.log('🔍 Validando código con API:', config.validationUrl);
      
      // Preparar headers
      const headers = {
        'Content-Type': 'application/json'
      };
      
      // Agregar token si está configurado
      if (config.apiToken) {
        headers['Authorization'] = `Bearer ${config.apiToken}`;
        console.log('🔑 Token agregado al header');
      }
      
      const response = await fetch(config.validationUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ code: cardCode })
      });
      
      const data = await response.json();
      console.log('📥 Respuesta de validación:', data);
      
      return data.valid === true;
    } catch (error) {
      console.error('❌ Error validando con API:', error);
      // Si falla la API, validar localmente
      return true;
    }
  }
  
  // Validación local si no hay URL configurada
  console.log('✅ Código válido (validación local)');
  return true;
}

// Consumir código (registrar uso)
async function consumeCode(cardCode) {
  if (!config.consumeCodeUrl) return;
  
  try {
    console.log('📤 Consumiendo código:', config.consumeCodeUrl);
    
    // Preparar headers
    const headers = {
      'Content-Type': 'application/json'
    };
    
    // Agregar token si está configurado
    if (config.apiToken) {
      headers['Authorization'] = `Bearer ${config.apiToken}`;
      console.log('🔑 Token agregado al header');
    }
    
    const response = await fetch(config.consumeCodeUrl, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ 
        code: cardCode,
        timestamp: new Date().toISOString(),
        minutes: config.gameMinutes
      })
    });
    
    const data = await response.json();
    console.log('✅ Código consumido:', data);
  } catch (error) {
    console.error('❌ Error consumiendo código:', error);
  }
}

// Mostrar estado de éxito
function showSuccessState() {
  scanState.classList.add('hidden');
  successState.classList.remove('hidden');
}

// Mostrar estado de escaneo
function showScanState() {
  console.log('🔄 Volviendo al estado de escaneo');
  successState.classList.add('hidden');
  scanState.classList.remove('hidden');
  cardInput.value = '';
  
  // Forzar foco múltiples veces para asegurar
  setTimeout(() => cardInput.focus(), 0);
  setTimeout(() => cardInput.focus(), 100);
  setTimeout(() => cardInput.focus(), 300);
  setTimeout(() => cardInput.focus(), 500);
  
  console.log('✅ Estado de escaneo restaurado - listo para nueva tarjeta');
}

// Iniciar sesión de juego
function startGameSession() {
  remainingTime = GAME_DURATION;
  updateTimerDisplay();
  
  // Iniciar temporizador
  gameTimer = setInterval(() => {
    remainingTime--;
    updateTimerDisplay();
    
    if (remainingTime <= 0) {
      endGameSession();
    }
  }, 1000);
}

// Actualizar visualización del temporizador
function updateTimerDisplay() {
  if (timerDisplay) {
    // Formatear tiempo como mm:ss
    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;
    const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    timerDisplay.textContent = formattedTime;
    
    // Cambiar color según el tiempo restante
    if (remainingTime <= 10) {
      timerDisplay.classList.add('text-red-600');
      timerDisplay.classList.remove('text-orange-600', 'text-gray-800');
    } else if (remainingTime <= 30) {
      timerDisplay.classList.add('text-orange-600');
      timerDisplay.classList.remove('text-red-600', 'text-gray-800');
    } else {
      timerDisplay.classList.remove('text-red-600', 'text-orange-600');
      timerDisplay.classList.add('text-gray-800');
    }
  }
}

// Finalizar sesión de juego
function endGameSession() {
  if (gameTimer) {
    clearInterval(gameTimer);
    gameTimer = null;
  }
  
  // Volver al estado de escaneo
  setTimeout(() => {
    showScanState();
  }, 500);
}

// Escuchar eventos del proceso principal (si está disponible)
if (window.electronAPI) {
  window.electronAPI.onMinimizeWindow(() => {
    console.log('Ventana minimizada');
  });
  
  window.electronAPI.onMaximizeWindow(() => {
    console.log('Ventana restaurada - Restaurando foco al input');
    // Asegurar que el input tenga foco cuando se restaura
    setTimeout(() => {
      if (!scanState.classList.contains('hidden')) {
        cardInput.focus();
        console.log('Foco restaurado al input');
      }
    }, 100);
  });
}

// Prevenir que se cierre con teclas comunes o salga de pantalla completa
window.addEventListener('keydown', (e) => {
  // Atajo para abrir configuración: Ctrl+Shift+S
  if (e.ctrlKey && e.shiftKey && e.key === 'S') {
    e.preventDefault();
    openSettingsWithPassword();
    return false;
  }
  
  // Cerrar modal con Escape
  if (e.key === 'Escape') {
    if (passwordModal && !passwordModal.classList.contains('hidden')) {
      e.preventDefault();
      closePasswordModal();
      return false;
    }
  }
  
  // Prevenir Alt+F4, Ctrl+W, F11, Esc (salir de pantalla completa), etc.
  if ((e.altKey && e.key === 'F4') || 
      (e.ctrlKey && e.key === 'w') ||
      (e.ctrlKey && e.key === 'W') ||
      e.key === 'F11' || // Prevenir toggle pantalla completa
      e.key === 'Escape') { // Prevenir salir de pantalla completa
    e.preventDefault();
    return false;
  }
});

// Abrir modal de contraseña
function openSettingsWithPassword() {
  if (passwordModal) {
    passwordModal.classList.remove('hidden');
    passwordInput.value = '';
    passwordError.classList.add('hidden');
    
    // Enfocar input de contraseña después de un pequeño delay
    setTimeout(() => {
      passwordInput.focus();
      console.log('🔑 Modal de contraseña abierto');
    }, 150);
  }
}

// Cerrar modal de contraseña
function closePasswordModal() {
  if (passwordModal) {
    passwordModal.classList.add('hidden');
    passwordInput.value = '';
    passwordError.classList.add('hidden');
    
    // Restaurar foco al input principal
    setTimeout(() => {
      if (!scanState.classList.contains('hidden')) {
        cardInput.focus();
      }
    }, 100);
  }
}

// Verificar contraseña y abrir configuración
async function verifyPasswordAndOpen() {
  const password = passwordInput.value;
  
  if (!password) {
    passwordError.textContent = '❌ Ingresa una contraseña';
    passwordError.classList.remove('hidden');
    return;
  }
  
  try {
    if (window.electronAPI && window.electronAPI.verifyPassword) {
      const isValid = await window.electronAPI.verifyPassword(password);
      
      if (isValid) {
        console.log('✅ Contraseña correcta - Abriendo configuración');
        closePasswordModal();
        
        if (window.electronAPI.openSettings) {
          window.electronAPI.openSettings();
        }
      } else {
        passwordError.textContent = '❌ Contraseña incorrecta';
        passwordError.classList.remove('hidden');
        passwordInput.value = '';
        passwordInput.focus();
        console.log('❌ Contraseña incorrecta');
      }
    }
  } catch (error) {
    console.error('Error verificando contraseña:', error);
    passwordError.textContent = '❌ Error al verificar contraseña';
    passwordError.classList.remove('hidden');
  }
}

