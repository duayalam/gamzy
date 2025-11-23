# Gamzy - Sistema de Control por Tarjeta NFC

## 🎮 Descripción
**Gamzy** es un sistema de kiosco configurable para cibercafés que requiere escaneo de **tarjeta NFC** para iniciar sesiones de juego. **100% personalizable** a través del panel de configuración.

## ⚙️ Características

### Flujo de Trabajo
1. **Pantalla de Espera**: Muestra "Escanea tu tarjeta para iniciar"
2. **Escaneo**: El lector NFC/código de barras escanea automáticamente la tarjeta
3. **Validación**: El sistema valida el código (mínimo 4 caracteres)
4. **Inicio de Sesión**: 
   - Muestra mensaje de éxito
   - Inicia contador de tiempo configurado
   - Ventana se minimiza automáticamente después de 2 segundos
5. **Fin de Sesión**: 
   - Al terminar el tiempo, la ventana se maximiza automáticamente
   - Vuelve a la pantalla de escaneo
   - Listo para la siguiente sesión

### Seguridad
- ❌ **No se puede cerrar** con el botón X (está deshabilitado)
- ❌ **No se puede cerrar** con Alt+F4 o Ctrl+W
- ✅ **Solo se puede cerrar** desde el Task Manager o creando un método de autenticación

## ⚙️ Panel de Configuración

### Acceder a la Configuración
Hay dos formas de acceder:
1. **Botón de Configuración**: Haz clic en el ícono de engranaje ⚙️ en la esquina superior derecha
2. **Atajo de Teclado**: Presiona **Ctrl + Shift + S**

Ingresa la contraseña (por defecto: `admin123`)

### Configuraciones Disponibles

#### 📱 Información de la Aplicación
- **Nombre de la Aplicación**: Personaliza el título (ej: "CYBER ELITE", "GAMING ZONE")
- **URL del Logo**: Ruta local o URL de tu logo personalizado
  - Ejemplo local: `logo.png`
  - Ejemplo URL: `https://tudominio.com/logo.png`

#### ⏱️ Tiempo de Juego
- **Minutos por Sesión**: De 1 a 120 minutos (configurable)

#### 🔗 APIs y Validación
- **URL de Validación**: Endpoint para validar códigos de tarjeta NFC
  - Método: POST
  - Body: `{code: "xxx"}`
  - Respuesta esperada: `{valid: true/false}`
  
- **URL de Consumo**: Endpoint para registrar uso de tarjeta NFC
  - Método: POST
  - Body: `{code: "xxx", timestamp: "...", minutes: 60}`
  
- **Token de API**: Token de autenticación para las peticiones
  - Se envía automáticamente como: `Authorization: Bearer [token]`
  - Opcional - solo si tu API lo requiere
  
- **Longitud Mínima del Código**: Validación básica (mínimo de caracteres)

#### 🔒 Seguridad
- **Contraseña de Configuración**: Cambiar contraseña de acceso al panel

#### 🛠️ Desarrollo
- **Mostrar DevTools**: Activar/desactivar consola de desarrollo

### Archivo de Configuración

Todas las configuraciones se guardan en `config.json`:

```json
{
  "appName": "GAMZY",
  "logoUrl": "",
  "gameMinutes": 1,
  "validationUrl": "https://api.ejemplo.com/validate",
  "consumeCodeUrl": "https://api.ejemplo.com/consume",
  "apiToken": "tu_token_secreto_aqui",
  "settingsPassword": "admin123",
  "minCodeLength": 4,
  "showDevTools": true
}
```

## 🚀 Comandos

### Desarrollo
```bash
# Terminal 1: Compilar CSS en modo watch
npm run build:css

# Terminal 2: Iniciar Electron
npm start
```

### Producción
```bash
# Compilar CSS una sola vez
npm run build:css:prod

# Iniciar aplicación
npm start
```

## 📁 Estructura de Archivos

```
gamzy/
├── main.js              # Proceso principal de Electron
├── preload.js           # Script de preload para IPC seguro
├── icon.png             # Icono de la aplicación (512x512 recomendado)
├── config.json          # Configuración de la aplicación
├── public_html/
│   ├── index.html       # Interfaz de usuario
│   ├── renderer.js      # Lógica del renderer (frontend)
│   ├── settings.html    # Panel de configuración
│   ├── settings.js      # Lógica de configuración
│   └── output.css       # CSS compilado de Tailwind
├── src/
│   └── input.css        # CSS fuente de Tailwind
└── tailwind.config.js   # Configuración de Tailwind
```

## 🖼️ Agregar Icono Personalizado

1. **Crea o descarga tu icono**:
   - Tamaño recomendado: **512x512 píxeles** o **256x256 píxeles**
   - Formato: PNG con fondo transparente

2. **Guarda el archivo**:
   - Coloca tu icono en la raíz del proyecto
   - Nómbralo como `icon.png`

3. **El icono se aplicará automáticamente** a:
   - ✅ Ventana principal
   - ✅ Ventana de configuración
   - ✅ Barra de tareas (Windows)
   - ✅ Pestaña del navegador (favicon)
   - ✅ Alt+Tab

### Diferentes Formatos por Plataforma

**Windows**: Puedes usar `.ico` para mejor calidad
```javascript
icon: path.join(__dirname, 'icon.ico')
```

**macOS**: Usa `.icns`
```javascript
icon: path.join(__dirname, 'icon.icns')
```

**Linux**: PNG funciona perfectamente
```javascript
icon: path.join(__dirname, 'icon.png')
```

## 🔧 Personalización

### Cambiar duración de sesión
En `renderer.js`, modifica:
```javascript
const GAME_DURATION = 60; // Cambiar a los segundos deseados
```

En `main.js`, modifica:
```javascript
gameTimer = setTimeout(() => {
  // ...
}, 60000); // Cambiar a los milisegundos deseados
```

### Validación de tarjetas
En `renderer.js`, función `validateCard()`:
```javascript
function validateCard(cardCode) {
  // Agregar tu lógica de validación aquí
  // Ejemplo: consultar API, verificar base de datos, etc.
  return cardCode.length >= 4;
}
```

### Estilos y diseño
Modifica `public_html/index.html` usando clases de Tailwind CSS.
Después, recompila el CSS con `npm run build:css:prod`.

## 🔒 Cerrar la Aplicación

Para cerrar la aplicación completamente:
1. Abrir Task Manager (Ctrl+Shift+Esc)
2. Buscar "Neurona Gamer" o "Electron"
3. Clic derecho → "Finalizar tarea"

### Agregar autenticación para cerrar (opcional)
Puedes agregar un atajo de teclado secreto en `renderer.js`:
```javascript
// Ejemplo: Ctrl+Shift+Alt+Q para cerrar
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.altKey && e.key === 'Q') {
    if (confirm('¿Cerrar aplicación?')) {
      window.close();
    }
  }
});
```

## 📝 Notas Importantes

- El input está invisible pero siempre activo para capturar el lector NFC/código de barras
- Los lectores NFC y de código de barras típicamente envían Enter automáticamente
- El sistema mantiene el foco en el input automáticamente
- La aplicación está diseñada para pantalla completa en kioscos
- Compatible con lectores NFC, RFID y código de barras

## 🐛 Solución de Problemas

**El lector NFC no escanea:**
- Verifica que el lector esté configurado para enviar Enter al final
- Asegúrate de que la ventana tenga foco
- Prueba escribiendo manualmente el código y presionando Enter
- Verifica que el lector esté en modo "teclado" (keyboard emulation)

**La ventana no se minimiza:**
- Verifica la consola de desarrollador (F12)
- Revisa que el preload.js esté cargando correctamente
- Revisa los logs en la consola

**CSS no actualiza:**
- Ejecuta `npm run build:css:prod`
- Recarga la ventana (Ctrl+R en modo desarrollo)

**Validación con API no funciona:**
- Verifica que las URLs estén correctas en la configuración
- Revisa la consola del navegador para errores de red
- Asegúrate de que el servidor API esté corriendo y accesible

