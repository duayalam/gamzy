# 🚀 Guía de Actualización - Gamzy

Esta guía explica cómo lanzar nuevas versiones y cómo los clientes se actualizan automáticamente.

## 📋 Sistema de Actualización

### ✅ Ventajas:
- ✅ Auto-actualización desde GitHub
- ✅ Cada cliente mantiene su `config.json`
- ✅ Los usuarios NO pierden su configuración
- ✅ Actualización con un solo clic

---

## 🔧 Configuración Inicial (Una sola vez)

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Crear Repositorio en GitHub

1. Crea un nuevo repositorio: `gamzy`
2. Hazlo público o privado
3. Copia la URL

### 3. Configurar GitHub Token

Para publicar releases necesitas un token de GitHub:

1. Ve a: https://github.com/settings/tokens
2. Click en "Generate new token" (classic)
3. Dale estos permisos:
   - `repo` (todos)
   - `write:packages`
4. Copia el token
5. Guárdalo como variable de entorno:

**Windows (PowerShell):**
```powershell
$env:GH_TOKEN="tu_token_aqui"
```

**Windows (CMD):**
```cmd
set GH_TOKEN=tu_token_aqui
```

### 4. Actualizar package.json

Cambia en `package.json`:

```json
"publish": {
  "provider": "github",
  "owner": "tu-usuario-github",  ← Cambiar
  "repo": "gamzy"                ← Cambiar
}
```

### 5. Subir Código a GitHub

```bash
git init
git add .
git commit -m "Initial commit - Gamzy v1.0.0"
git branch -M main
git remote add origin https://github.com/tu-usuario/gamzy.git
git push -u origin main
```

---

## 🎯 Lanzar Nueva Versión

### Paso 1: Actualizar Versión

Edita `package.json`:

```json
{
  "version": "1.0.1"  ← Incrementar
}
```

### Paso 2: Hacer Cambios

Edita el código que necesites cambiar (main.js, renderer.js, etc.)

**IMPORTANTE:** NO cambies `config.json` - ese archivo es único para cada cliente.

### Paso 3: Compilar y Publicar

```bash
# Compilar CSS
npm run build:css:prod

# Construir y publicar
npm run publish
```

Esto:
1. ✅ Compila el CSS
2. ✅ Genera el instalador `.exe`
3. ✅ Crea un Release en GitHub
4. ✅ Sube el instalador

### Paso 4: Verificar en GitHub

1. Ve a tu repo → Releases
2. Verás la nueva versión publicada
3. El archivo `.exe` estará adjunto

---

## 🔄 Cómo se Actualiza el Cliente

### Automático al Abrir:

1. El cliente abre Gamzy
2. **Después de 3 segundos, busca actualizaciones automáticamente**
3. Si hay una nueva versión, muestra un mensaje
4. Usuario hace clic en "Sí"
5. Descarga la actualización
6. Al cerrar la app, se instala automáticamente
7. **Su `config.json` NO se toca**

### Manual desde Configuración:

1. Usuario presiona `Ctrl + Shift + S` o click en ⚙️
2. Ingresa contraseña
3. Va a la sección "🔄 Actualizaciones"
4. Click en "🔍 Buscar Actualizaciones"
5. Si hay actualización, descarga automáticamente
6. Se instala al cerrar la app

### Flujo de Usuario:

```
┌──────────────────────────────┐
│  Cliente abre Gamzy v1.0.0   │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│ "Nueva versión 1.0.1         │
│  disponible. ¿Descargar?"    │
│                              │
│  [Sí]  [Después]             │
└──────────┬───────────────────┘
           │ (Click en Sí)
           ▼
┌──────────────────────────────┐
│  Descargando... 50%          │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│ "Actualización descargada.   │
│  Se instalará al cerrar"     │
│                              │
│  [Reiniciar]  [Después]      │
└──────────┬───────────────────┘
           │ (Click en Reiniciar)
           ▼
┌──────────────────────────────┐
│  Instalando actualización... │
└──────────┬───────────────────┘
           │
           ▼
┌──────────────────────────────┐
│  Gamzy v1.0.1 iniciado       │
│  Config.json intacto ✅      │
└──────────────────────────────┘
```

---

## 📁 Archivos que se Actualizan vs NO se Actualizan

### ✅ SE ACTUALIZAN (en cada release):
- `main.js`
- `preload.js`
- `renderer.js`
- `settings.js`
- `index.html`
- `settings.html`
- `output.css`
- `icon.png`
- Cualquier código de la app

### ❌ NO SE ACTUALIZAN (único por cliente):
- `config.json` ← **Protegido**
- Datos de usuario
- Configuraciones personalizadas

---

## 🎯 Ejemplo Completo

### Escenario: Quieres agregar una nueva función

**1. Hacer cambios en el código:**
```javascript
// renderer.js
function nuevaFuncion() {
  // Tu código nuevo
}
```

**2. Actualizar versión en package.json:**
```json
{
  "version": "1.1.0"  // De 1.0.0 → 1.1.0
}
```

**3. Publicar:**
```bash
npm run publish
```

**4. Tus clientes:**
- Abren Gamzy
- Ven "Nueva versión 1.1.0 disponible"
- Actualizan con 1 clic
- Mantienen su configuración

---

## 🛠️ Comandos Disponibles

```bash
# Desarrollo
npm start                    # Ejecutar app
npm run dev                  # Compilar CSS en modo watch

# Producción
npm run build:css:prod       # Compilar CSS minificado
npm run build                # Generar instalador
npm run build:win            # Generar solo Windows
npm run publish              # Compilar + Publicar en GitHub
```

---

## 🔐 Seguridad del config.json

El `config.json` está protegido de 3 formas:

1. **`.gitignore`**: No se sube a GitHub
2. **`config.example.json`**: Template en el repo
3. **electron-updater**: NO sobrescribe archivos de usuario

### Para Nuevos Clientes:

Al instalar por primera vez, la app:
1. Busca `config.json`
2. Si no existe, crea uno con valores por defecto
3. El usuario lo personaliza
4. Futuras actualizaciones lo respetan

---

## 📊 Versionado Semántico

Usa este formato: `MAJOR.MINOR.PATCH`

- **MAJOR** (1.0.0 → 2.0.0): Cambios grandes, incompatibles
- **MINOR** (1.0.0 → 1.1.0): Nuevas funciones compatibles
- **PATCH** (1.0.0 → 1.0.1): Correcciones de bugs

Ejemplos:
- Nueva función → `1.0.0` → `1.1.0`
- Fix de bug → `1.0.0` → `1.0.1`
- Cambio grande → `1.0.0` → `2.0.0`

---

## ❓ Preguntas Frecuentes

### ¿Cuánto pesa la actualización?
Depende de los cambios, pero típicamente 50-100 MB (solo archivos modificados).

### ¿Qué pasa si el usuario no actualiza?
Nada, sigue usando la versión antigua. Las actualizaciones son opcionales.

### ¿Puedo forzar una actualización?
Sí, cambia en `main.js`:
```javascript
autoUpdater.autoDownload = true  // Descarga automática
```

### ¿Funciona sin internet?
No, necesita internet para buscar y descargar actualizaciones.

### ¿Puedo probar sin publicar?
Sí, usa:
```bash
npm run build  # Solo genera el instalador local
```

---

## 🎉 ¡Listo!

Ahora tienes un sistema profesional de actualizaciones automáticas. Tus clientes siempre tendrán la última versión sin perder su configuración. 🚀

Para más info: https://www.electron.build/auto-update

