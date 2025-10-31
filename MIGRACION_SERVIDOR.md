# Guía de Migración al Servidor

## Configuración Actual

La aplicación está configurada para trabajar con **localStorage compartido** que simula un servidor. Todos los datos se guardan en:

- **Clave del servidor**: `locationTrackerServerDB` (localStorage)
- El admin siempre ve estos datos, incluso si el usuario borra su navegador

## Pasos para Migrar al Hosting

### 1. Backend - Endpoints Necesarios

Necesitas crear estos endpoints en tu servidor:

#### **POST `/api/users`** - Guardar/Actualizar Usuario
```javascript
// Ejemplo con Node.js/Express
app.post('/api/users', async (req, res) => {
    const userData = req.body;
    // Guardar en base de datos (MongoDB, MySQL, etc.)
    // ...
    res.json({ success: true, data: userData });
});
```

#### **GET `/api/users`** - Obtener Todos los Usuarios
```javascript
app.get('/api/users', async (req, res) => {
    // Obtener todos los usuarios de la base de datos
    const users = await db.getUsers();
    res.json(users);
});
```

#### **POST `/api/users/:username/videos`** - Guardar Video de Usuario
```javascript
app.post('/api/users/:username/videos', async (req, res) => {
    const { username } = req.params;
    const videoData = req.body;
    // Guardar video en base de datos o almacenamiento
    // ...
    res.json({ success: true });
});
```

### 2. Frontend - Modificar app.js

En el archivo `app.js`, busca las funciones marcadas con:
```javascript
// ============================================
// AQUÍ VA TU CÓDIGO CUANDO MIGRES AL HOSTING:
// ============================================
```

Y reemplaza el código de localStorage con llamadas fetch a tu API:

#### Función `saveToServer()`
```javascript
function saveToServer(userData) {
    fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
    })
    .then(response => response.json())
    .then(data => {
        console.log('✅ Datos guardados en servidor:', data);
        // Opcional: mantener backup en localStorage
        const serverDB = JSON.parse(localStorage.getItem(STORAGE_KEYS.SERVER_DATABASE) || '[]');
        const userIndex = serverDB.findIndex(u => u.username === userData.username);
        if (userIndex !== -1) {
            serverDB[userIndex] = userData;
        } else {
            serverDB.push(userData);
        }
        localStorage.setItem(STORAGE_KEYS.SERVER_DATABASE, JSON.stringify(serverDB));
    })
    .catch(error => {
        console.error('Error al guardar en servidor:', error);
        // Fallback: guardar en localStorage si el servidor falla
        const serverDB = JSON.parse(localStorage.getItem(STORAGE_KEYS.SERVER_DATABASE) || '[]');
        // ... código de respaldo
    });
}
```

#### Función `loadFromServer()`
```javascript
function loadFromServer() {
    return fetch('/api/users')
        .then(response => response.json())
        .then(data => {
            // Opcional: guardar backup en localStorage
            localStorage.setItem(STORAGE_KEYS.SERVER_DATABASE, JSON.stringify(data));
            return data;
        })
        .catch(error => {
            console.error('Error al cargar desde servidor:', error);
            // Fallback: cargar desde localStorage
            return JSON.parse(localStorage.getItem(STORAGE_KEYS.SERVER_DATABASE) || '[]');
        });
}
```

#### Función `saveVideoToServer()`
```javascript
function saveVideoToServer(username, videoData) {
    fetch(`/api/users/${username}/videos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(videoData)
    })
    .then(response => response.json())
    .then(data => {
        console.log('✅ Video guardado en servidor:', data);
        // Actualizar localStorage como backup
        const serverDB = JSON.parse(localStorage.getItem(STORAGE_KEYS.SERVER_DATABASE) || '[]');
        const userIndex = serverDB.findIndex(u => u.username === username);
        if (userIndex !== -1) {
            if (!serverDB[userIndex].videos) serverDB[userIndex].videos = [];
            serverDB[userIndex].videos.push(videoData);
            localStorage.setItem(STORAGE_KEYS.SERVER_DATABASE, JSON.stringify(serverDB));
        }
    })
    .catch(error => {
        console.error('Error al guardar video en servidor:', error);
        // Fallback a localStorage
    });
}
```

### 3. Consideraciones de Seguridad

1. **Autenticación**: Implementa tokens JWT o sesiones
2. **Validación**: Valida todos los datos en el servidor
3. **HTTPS**: Usa HTTPS obligatorio para geolocalización y cámara
4. **Tamaño de videos**: Limita el tamaño de videos subidos
5. **Rate Limiting**: Limita las peticiones por usuario
6. **CORS**: Configura CORS correctamente

### 4. Base de Datos - Estructura Sugerida

#### Tabla `users`
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(255) UNIQUE NOT NULL,
    ip VARCHAR(45),
    latitude DECIMAL(10, 6),
    longitude DECIMAL(10, 6),
    accuracy DECIMAL(10, 2),
    lastLogin DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### Tabla `videos`
```sql
CREATE TABLE videos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT,
    videoData LONGTEXT, -- O guardar en storage y solo la URL
    size INT,
    type VARCHAR(50),
    duration INT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id)
);
```

### 5. Almacenamiento de Videos

**Opción 1: Base de Datos** (para videos pequeños)
- Guardar base64 directamente en la base de datos

**Opción 2: Sistema de Archivos** (recomendado)
- Guardar archivos en el servidor
- Guardar solo la URL en la base de datos
- Usar servicios como AWS S3, Google Cloud Storage, etc.

**Opción 3: CDN**
- Subir a un CDN
- Guardar URL en base de datos

### 6. Testing

Después de la migración, prueba:

1. ✅ Registro de usuario guarda en servidor
2. ✅ Login de admin carga datos del servidor
3. ✅ Videos se guardan en servidor
4. ✅ Datos persisten aunque usuario borre localStorage
5. ✅ Admin siempre ve todos los datos

### 7. Configuración de Variables de Entorno

Crea un archivo `.env`:
```env
API_URL=https://tudominio.com/api
DATABASE_URL=mysql://user:pass@localhost/db
UPLOAD_DIR=/uploads/videos
MAX_VIDEO_SIZE=10485760
```

## Notas Importantes

- **Backup**: La aplicación mantiene backup en localStorage por si el servidor falla
- **Grados Decimales**: Las coordenadas se guardan con 6 decimales (precisión de metros)
- **Cámara**: La cámara se graba en segundo plano sin mostrar vista previa
- **Persistencia**: Todos los datos críticos se guardan en el servidor

## Soporte

Si necesitas ayuda con la migración, revisa los comentarios en `app.js` donde están marcadas las funciones a modificar.

