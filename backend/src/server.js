const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Importar rutas
const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const categoriesRoutes = require('./routes/categories');
const fileRoutes = require('./routes/files');
const externalLinksRoutes = require('./routes/externalLinks');
const studentRoutes = require('./routes/students'); // ← NUEVA LÍNEA
const enrollmentRoutes = require('./routes/enrollments');

// Configurar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares globales
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Middleware de logging para desarrollo
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// Rutas principales
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/links', externalLinksRoutes);
app.use('/api/students', studentRoutes); 
app.use('/api/enrollments', enrollmentRoutes);

// Ruta de prueba
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'API funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Sistema LMS Educativo - API REST',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      courses: '/api/courses',
      categories: '/api/categories',
      files: '/api/files',
      links: '/api/links',
      students: '/api/students', // ← NUEVA LÍNEA
      test: '/api/test'
    }
  });
});

// Manejo de rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
    path: req.originalUrl
  });
});

// Manejo global de errores
app.use((error, req, res, next) => {
  console.error('Error no manejado:', error);
  
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`🔐 Auth endpoints: http://localhost:${PORT}/api/auth`);
  console.log(`📁 Files endpoints: http://localhost:${PORT}/api/files`);
  console.log(`🔗 Links endpoints: http://localhost:${PORT}/api/links`);
  console.log(`🎓 Students endpoints: http://localhost:${PORT}/api/students`); // ← NUEVA LÍNEA
  console.log(`🧪 Test endpoint: http://localhost:${PORT}/api/test`);
});

// Manejo de cierre graceful
process.on('SIGINT', () => {
  console.log('\n🔴 Cerrando servidor...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🔴 Cerrando servidor...');
  process.exit(0);
});