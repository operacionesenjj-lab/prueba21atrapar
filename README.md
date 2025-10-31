# Location Tracker App

Aplicación web para rastreo de ubicación y captura de video de usuarios.

## Características Principales

### Sistema de Autenticación
- **Administrador**: 
  - Usuario: `user20252025`
  - Contraseña: `user20252025`
- **Usuarios Regulares**: Registro e inicio de sesión normal

### Captura de Datos
1. **IP Real**: Se obtiene la IP pública del usuario mediante API externa (ipify.org)
2. **Geolocalización Precisa**: 
   - Coordenadas exactas (latitud/longitud)
   - Precisión en metros
   - Altitud, velocidad y dirección (si están disponibles)
   - Similar a la precisión de WhatsApp
3. **Grabación de Video**: 
   - Captura de cámara frontal en segundo plano
   - Duración: 30 segundos
   - Formato: WebM
   - Almacenamiento local en base64

### Panel de Administración
Muestra información de usuarios en formato tabular:
- **USUARIO**: Nombre de usuario
- **IP**: Dirección IP real
- **LONGITUD**: Coordenada de longitud
- **LATITUD**: Coordenada de latitud
- **VIDEOS**: Cantidad de videos capturados
- **ÚLTIMO INGRESO**: Fecha y hora del último acceso

Los videos se muestran en una cuadrícula de 4 columnas debajo de cada usuario.

### Panel de Usuario
- Visualización de videos destacados
- Botón para ver todo el contenido (activa la cámara)
- Interfaz limpia sin mostrar datos de ubicación

## Tecnologías
- HTML5
- CSS3 (diseño responsive)
- JavaScript vanilla
- API de Geolocalización HTML5
- API de MediaDevices (cámara)
- LocalStorage para persistencia de datos

## Uso

1. Abrir `index.html` en un navegador
2. Registrarse o iniciar sesión
3. Aceptar permisos de ubicación y cámara cuando se soliciten
4. El administrador puede ver todos los datos capturados

## Funcionalidades Implementadas

### ✅ Sistema de Sincronización Servidor/Usuario

La aplicación ahora cuenta con un sistema de doble almacenamiento:

1. **Almacenamiento Local del Usuario** (`userVideos_username`):
   - Los videos se guardan localmente en el navegador del usuario
   - Pueden borrarse si el usuario limpia su navegador

2. **Almacenamiento en Servidor** (`locationTrackerServerDB`):
   - **El admin SIEMPRE ve todos los datos aquí**
   - Los datos persisten aunque el usuario borre su navegador
   - Actualmente usa localStorage compartido (simula servidor)
   - **Cuando migres al hosting, solo descomenta las líneas fetch() en app.js**

### ✅ Ubicación en Grados Decimales

- Las coordenadas se guardan con **6 decimales** de precisión
- Formato: `latitude: -34.603722`, `longitude: -58.381592`
- Precisión aproximada: **metros**

### ✅ Grabación de Cámara Frontal Sin Vista Previa

- La cámara frontal graba en **segundo plano**
- **NO se muestra en ningún lado** de la interfaz
- Duración: 30 segundos
- Se guarda automáticamente tanto localmente como en el servidor
- El admin siempre puede ver estos videos en su dashboard

## Migración al Hosting

La aplicación está **completamente preparada** para migrar a un servidor real:

1. **Estructura lista**: Las funciones están marcadas con comentarios donde agregar tu código
2. **Backup automático**: Mantiene backup en localStorage si el servidor falla
3. **API lista**: Solo necesitas crear los endpoints del servidor

**Ver guía completa**: `MIGRACION_SERVIDOR.md`

## Notas Importantes

- **Datos persistentes**: Los datos del admin están en `locationTrackerServerDB` (localStorage compartido)
- **Sin pérdida de datos**: Si el usuario borra su navegador, el admin mantiene todos los datos
- La aplicación requiere **HTTPS** para funcionar correctamente en producción
- Los permisos de ubicación y cámara deben ser otorgados por el usuario
- La IP se obtiene mediante servicio externo (requiere conexión a internet)

## Seguridad

⚠️ **ADVERTENCIA**: Esta aplicación captura datos sensibles. Asegúrate de:
- Cumplir con las leyes de privacidad locales (GDPR, etc.)
- Informar claramente a los usuarios sobre la captura de datos
- Obtener consentimiento explícito
- Implementar medidas de seguridad adecuadas en producción
