# Ejemplo de API Backend

Este documento muestra cómo implementar las APIs necesarias para el sistema de validación y consumo de códigos de tarjetas NFC.

## 🔍 API de Validación

### Endpoint: POST /api/validate

Valida si un código de tarjeta NFC es válido antes de permitir el inicio de sesión.

**Request:**
```json
POST https://tu-dominio.com/api/validate
Content-Type: application/json
Authorization: Bearer tu_token_secreto_aqui

{
  "code": "ABC123XYZ"
}
```

**Response (Código Válido):**
```json
{
  "valid": true,
  "message": "Código válido",
  "remainingUses": 5,
  "expirationDate": "2025-12-31"
}
```

**Response (Código Inválido):**
```json
{
  "valid": false,
  "message": "Código inválido o expirado"
}
```

**Status Codes:**
- `200 OK` - Validación exitosa (revisa el campo `valid`)
- `400 Bad Request` - Petición mal formada
- `500 Internal Server Error` - Error del servidor

---

## 📤 API de Consumo

### Endpoint: POST /api/consume

Registra el uso de un código de tarjeta NFC cuando inicia una sesión de juego.

**Request:**
```json
POST https://tu-dominio.com/api/consume
Content-Type: application/json
Authorization: Bearer tu_token_secreto_aqui

{
  "code": "ABC123XYZ",
  "timestamp": "2025-11-23T01:30:00.000Z",
  "minutes": 60
}
```

**Response (Exitoso):**
```json
{
  "success": true,
  "message": "Código consumido exitosamente",
  "sessionId": "sess_abc123",
  "remainingUses": 4
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Error: Código sin usos disponibles"
}
```

**Status Codes:**
- `200 OK` - Código consumido exitosamente
- `400 Bad Request` - Código inválido o sin usos
- `500 Internal Server Error` - Error del servidor

---

## 💡 Ejemplo de Implementación (Node.js + Express)

### Instalación
```bash
npm install express body-parser
```

### Código de Ejemplo

```javascript
const express = require('express');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

// Base de datos simulada
const cards = {
  'ABC123XYZ': {
    valid: true,
    uses: 5,
    usedTimes: 0,
    expirationDate: '2025-12-31'
  },
  'TEST1234': {
    valid: true,
    uses: 10,
    usedTimes: 3,
    expirationDate: '2025-12-31'
  }
};

// Endpoint de Validación
app.post('/api/validate', (req, res) => {
  const { code } = req.body;
  
  if (!code) {
    return res.status(400).json({
      valid: false,
      message: 'Código requerido'
    });
  }
  
  const card = cards[code];
  
  if (!card) {
    return res.json({
      valid: false,
      message: 'Código no existe'
    });
  }
  
  const hasUsesAvailable = card.usedTimes < card.uses;
  const isNotExpired = new Date(card.expirationDate) > new Date();
  
  if (!hasUsesAvailable) {
    return res.json({
      valid: false,
      message: 'Código sin usos disponibles'
    });
  }
  
  if (!isNotExpired) {
    return res.json({
      valid: false,
      message: 'Código expirado'
    });
  }
  
  return res.json({
    valid: true,
    message: 'Código válido',
    remainingUses: card.uses - card.usedTimes,
    expirationDate: card.expirationDate
  });
});

// Endpoint de Consumo
app.post('/api/consume', (req, res) => {
  const { code, timestamp, minutes } = req.body;
  
  if (!code) {
    return res.status(400).json({
      success: false,
      message: 'Código requerido'
    });
  }
  
  const card = cards[code];
  
  if (!card || !card.valid) {
    return res.json({
      success: false,
      message: 'Código inválido'
    });
  }
  
  if (card.usedTimes >= card.uses) {
    return res.json({
      success: false,
      message: 'Código sin usos disponibles'
    });
  }
  
  // Registrar uso
  card.usedTimes++;
  
  // Aquí guardarías en tu base de datos real
  console.log(`Código ${code} usado. Timestamp: ${timestamp}, Minutos: ${minutes}`);
  
  return res.json({
    success: true,
    message: 'Código consumido exitosamente',
    sessionId: `sess_${Date.now()}`,
    remainingUses: card.uses - card.usedTimes
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API corriendo en http://localhost:${PORT}`);
});
```

### Probar la API

```bash
# Validar código
curl -X POST http://localhost:3000/api/validate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer tu_token_secreto_aqui" \
  -d '{"code":"ABC123XYZ"}'

# Consumir código
curl -X POST http://localhost:3000/api/consume \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer tu_token_secreto_aqui" \
  -d '{"code":"ABC123XYZ","timestamp":"2025-11-23T01:30:00.000Z","minutes":60}'
```

---

## 🗄️ Ejemplo con Base de Datos (MySQL)

### Estructura de la Tabla

```sql
CREATE TABLE nfc_cards (
  id INT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(50) UNIQUE NOT NULL,
  total_uses INT DEFAULT 1,
  used_times INT DEFAULT 0,
  expiration_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE card_sessions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  card_code VARCHAR(50),
  start_time TIMESTAMP,
  duration_minutes INT,
  FOREIGN KEY (card_code) REFERENCES nfc_cards(code)
);
```

### Ejemplo con MySQL

```javascript
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'tu_usuario',
  password: 'tu_password',
  database: 'kiosco_db'
});

app.post('/api/validate', async (req, res) => {
  const { code } = req.body;
  
  try {
    const [rows] = await pool.query(
      'SELECT * FROM nfc_cards WHERE code = ? AND is_active = TRUE',
      [code]
    );
    
    if (rows.length === 0) {
      return res.json({ valid: false, message: 'Código no existe' });
    }
    
    const card = rows[0];
    const hasUses = card.used_times < card.total_uses;
    const notExpired = new Date(card.expiration_date) > new Date();
    
    return res.json({
      valid: hasUses && notExpired,
      message: hasUses && notExpired ? 'Código válido' : 'Código inválido',
      remainingUses: card.total_uses - card.used_times
    });
  } catch (error) {
    return res.status(500).json({ valid: false, message: 'Error del servidor' });
  }
});

app.post('/api/consume', async (req, res) => {
  const { code, timestamp, minutes } = req.body;
  
  try {
    // Verificar y actualizar en una transacción
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    const [rows] = await connection.query(
      'SELECT * FROM nfc_cards WHERE code = ? FOR UPDATE',
      [code]
    );
    
    if (rows.length === 0 || rows[0].used_times >= rows[0].total_uses) {
      await connection.rollback();
      return res.json({ success: false, message: 'Código inválido o sin usos' });
    }
    
    // Incrementar contador
    await connection.query(
      'UPDATE nfc_cards SET used_times = used_times + 1 WHERE code = ?',
      [code]
    );
    
    // Registrar sesión
    await connection.query(
      'INSERT INTO card_sessions (card_code, start_time, duration_minutes) VALUES (?, ?, ?)',
      [code, timestamp, minutes]
    );
    
    await connection.commit();
    connection.release();
    
    return res.json({
      success: true,
      message: 'Código consumido',
      remainingUses: rows[0].total_uses - rows[0].used_times - 1
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error del servidor' });
  }
});
```

---

## 🔐 Seguridad Recomendada

1. **HTTPS**: Usa HTTPS en producción
2. **Bearer Token**: El sistema envía automáticamente el token en el header
3. **Rate Limiting**: Limita peticiones por IP
4. **CORS**: Configura CORS apropiadamente
5. **Logs**: Registra todos los usos para auditoría

### Ejemplo con Bearer Token (Recomendado)

El sistema envía automáticamente el token configurado como:
```
Authorization: Bearer tu_token_secreto_aqui
```

**Implementación en el backend:**

```javascript
// Middleware de autenticación con Bearer Token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    return res.status(401).json({ error: 'Token requerido' });
  }
  
  if (token !== process.env.API_TOKEN) {
    return res.status(403).json({ error: 'Token inválido' });
  }
  
  next();
};

// Aplicar a los endpoints
app.post('/api/validate', authenticateToken, (req, res) => {
  // Tu lógica aquí
});

app.post('/api/consume', authenticateToken, (req, res) => {
  // Tu lógica aquí
});
```

### Ejemplo Alternativo con API Key

```javascript
// Ejemplo con API Key en header personalizado
app.use((req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (apiKey !== process.env.API_KEY) {
    return res.status(401).json({ error: 'No autorizado' });
  }
  next();
});
```

---

## 📋 Checklist de Implementación

- [ ] Crear base de datos y tablas
- [ ] Implementar endpoints de validación y consumo
- [ ] Probar con códigos de prueba
- [ ] Agregar autenticación/seguridad
- [ ] Configurar HTTPS
- [ ] Agregar logs y monitoreo
- [ ] Configurar URLs en el panel de configuración del kiosco
- [ ] Probar flujo completo

