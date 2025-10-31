// ============================================
// EJEMPLO DE CÓDIGO PARA EL SERVIDOR
// ============================================
// Este es un ejemplo de cómo deberían verse tus endpoints en el servidor
// Puedes usar Node.js/Express, Python/Flask, PHP, etc.

// ============================================
// EJEMPLO CON NODE.JS + EXPRESS + MONGODB
// ============================================

const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const app = express();

app.use(express.json({ limit: '50mb' })); // Para videos en base64

// Esquema de Usuario
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    ip: String,
    latitude: Number,
    longitude: Number,
    accuracy: Number,
    altitude: Number,
    lastLogin: Date,
    videos: [{
        data: String, // base64 o URL
        timestamp: Date,
        size: Number,
        type: String,
        duration: Number
    }]
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// ============================================
// ENDPOINTS
// ============================================

// POST /api/users - Guardar/Actualizar Usuario
app.post('/api/users', async (req, res) => {
    try {
        const userData = req.body;
        
        // Buscar si el usuario existe
        let user = await User.findOne({ username: userData.username });
        
        if (user) {
            // Actualizar usuario existente
            user.ip = userData.ip;
            user.latitude = userData.latitude;
            user.longitude = userData.longitude;
            user.accuracy = userData.accuracy;
            user.altitude = userData.altitude;
            user.lastLogin = new Date();
            // Preservar videos existentes
            if (userData.videos && userData.videos.length > 0) {
                user.videos = [...user.videos, ...userData.videos];
            }
        } else {
            // Crear nuevo usuario
            user = new User({
                ...userData,
                lastLogin: new Date()
            });
        }
        
        await user.save();
        
        res.json({ 
            success: true, 
            message: 'Usuario guardado exitosamente',
            user: user 
        });
    } catch (error) {
        console.error('Error al guardar usuario:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// GET /api/users - Obtener Todos los Usuarios
app.get('/api/users', async (req, res) => {
    try {
        const users = await User.find({}).sort({ lastLogin: -1 });
        res.json(users);
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// POST /api/users/:username/videos - Guardar Video de Usuario
app.post('/api/users/:username/videos', async (req, res) => {
    try {
        const { username } = req.params;
        const videoData = req.body;
        
        const user = await User.findOne({ username });
        
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                error: 'Usuario no encontrado' 
            });
        }
        
        // Agregar video al usuario
        if (!user.videos) {
            user.videos = [];
        }
        
        user.videos.push({
            ...videoData,
            timestamp: new Date()
        });
        
        await user.save();
        
        res.json({ 
            success: true, 
            message: 'Video guardado exitosamente',
            videoCount: user.videos.length
        });
    } catch (error) {
        console.error('Error al guardar video:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// GET /api/users/:username - Obtener Usuario Específico
app.get('/api/users/:username', async (req, res) => {
    try {
        const { username } = req.params;
        const user = await User.findOne({ username });
        
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                error: 'Usuario no encontrado' 
            });
        }
        
        res.json(user);
    } catch (error) {
        console.error('Error al obtener usuario:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// DELETE /api/users/:username/videos/:videoId - Eliminar Video
app.delete('/api/users/:username/videos/:videoId', async (req, res) => {
    try {
        const { username, videoId } = req.params;
        
        const user = await User.findOne({ username });
        
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                error: 'Usuario no encontrado' 
            });
        }
        
        user.videos = user.videos.filter(
            v => v._id.toString() !== videoId
        );
        
        await user.save();
        
        res.json({ 
            success: true, 
            message: 'Video eliminado exitosamente' 
        });
    } catch (error) {
        console.error('Error al eliminar video:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// ============================================
// CONFIGURACIÓN DEL SERVIDOR
// ============================================

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/locationtracker', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => {
    console.log('✅ Conectado a MongoDB');
    app.listen(PORT, () => {
        console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
    });
})
.catch(error => {
    console.error('❌ Error al conectar a MongoDB:', error);
});

// ============================================
// OPCIONAL: MIDDLEWARE DE SEGURIDAD
// ============================================

// CORS
const cors = require('cors');
app.use(cors({
    origin: ['https://tudominio.com', 'http://localhost:3000'],
    credentials: true
}));

// Rate Limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100 // 100 peticiones por ventana
});
app.use('/api/', limiter);

// Autenticación JWT (opcional pero recomendado)
const jwt = require('jsonwebtoken');
const authenticateToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'Token no proporcionado' });
    }
    
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Token inválido' });
        }
        req.user = user;
        next();
    });
};

// Aplicar autenticación a rutas protegidas
app.use('/api/users', authenticateToken);
app.use('/api/users/:username/videos', authenticateToken);

// ============================================
// ALTERNATIVA: GUARDAR VIDEOS EN STORAGE
// ============================================

// Si prefieres guardar videos como archivos en lugar de base64:
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './uploads/videos/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, `${req.params.username}-${uniqueSuffix}.webm`);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB máximo
});

// Endpoint alternativo para subir videos como archivo
app.post('/api/users/:username/videos/upload', 
    upload.single('video'),
    async (req, res) => {
        try {
            const { username } = req.params;
            const videoUrl = `/uploads/videos/${req.file.filename}`;
            
            const user = await User.findOne({ username });
            
            if (!user) {
                return res.status(404).json({ error: 'Usuario no encontrado' });
            }
            
            user.videos.push({
                data: videoUrl, // URL en lugar de base64
                timestamp: new Date(),
                size: req.file.size,
                type: req.file.mimetype,
                duration: 30
            });
            
            await user.save();
            
            res.json({ 
                success: true, 
                message: 'Video subido exitosamente',
                videoUrl: videoUrl
            });
        } catch (error) {
            console.error('Error al subir video:', error);
            res.status(500).json({ error: error.message });
        }
    }
);

// ============================================
// NOTAS FINALES
// ============================================

/*
1. INSTALAR DEPENDENCIAS:
   npm install express mongoose multer cors express-rate-limit jsonwebtoken

2. VARIABLES DE ENTORNO (.env):
   MONGODB_URI=mongodb://localhost:27017/locationtracker
   JWT_SECRET=tu_secreto_super_seguro
   PORT=3000

3. MANTENER BACKUP:
   En el frontend (app.js), mantener el código de backup en localStorage
   por si el servidor falla

4. OPTIMIZACIÓN:
   - Para videos grandes, usar almacenamiento en la nube (AWS S3, etc.)
   - Implementar compresión de videos
   - Usar CDN para servir videos

5. SEGURIDAD:
   - Validar todos los inputs
   - Sanitizar datos
   - Implementar rate limiting
   - Usar HTTPS obligatorio
   - Validar tokens JWT
*/

