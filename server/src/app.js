// ============================================================
// App Principal del Servidor
// ============================================================
// Este archivo es el punto de entrada del backend.
// Configura Express con todos los middlewares necesarios y arranca el servidor.
//
// Middlewares configurados:
// 1. dotenv → Carga las variables de entorno desde .env
// 2. CORS → Permite peticiones del frontend (solo URLs autorizadas)
// 3. express.json() → Parsea bodies JSON (para otros endpoints futuros)
// 4. /api/images → Rutas de gestión de imágenes
//
// ¿Por qué un solo archivo de configuración?
// - En servidores pequeños/medianos, un solo archivo es suficiente
// - Para escalabilidad futura, se puede separar en config/ y middleware/
// ============================================================

import express from 'express';
import cors from 'cors';
import { config } from 'dotenv';
import imageRoutes from './routes/imageRoutes.js';

// Cargar variables de entorno desde .env
// Esto debe ejecutarse ANTES de acceder a process.env
config();

// Crear la aplicación Express
const app = express();

// Puerto del servidor
// En producción, Railway/Vercel asignan un puerto automáticamente (process.env.PORT)
// En desarrollo, usamos 3001 para no confligir con el frontend (5173 por defecto de Vite)
const PORT = process.env.PORT || 3001;

// ============================================================
// Middlewares Globales
// ============================================================

// CORS (Cross-Origin Resource Sharing)
// ¿Por qué es necesario?
// - Por seguridad, los navegadores bloquean peticiones entre dominios distintos
// - Frontend corre en http://localhost:5173, backend en http://localhost:3001
// - Sin CORS, el navegador bloquearía las peticiones del frontend al backend
// - Configuramos solo la URL del frontend para no abrir el servidor a cualquier origen
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'DELETE'], // Solo métodos que usamos
    allowedHeaders: ['Content-Type'],   // Solo este header es necesario
  })
);

// Parsear JSON bodies
// Express no parsea JSON por defecto. Sin esto, req.body sería undefined
// Lo usamos para endpoints futuros que reciban datos en formato JSON
app.use(express.json());

// ============================================================
// Rutas de la API
// ============================================================

// Ruta de salud (health check)
// Útil para verificar que el servidor está corriendo
// Railway y otros servicios de deploy usan esto para monitoreo
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Rutas de imágenes
// Todas las rutas de imageRoutes se montan bajo /api/images
// Ejemplo: GET /api/images, POST /api/images, DELETE /api/images/:id
app.use('/api/images', imageRoutes);

// ============================================================
// Manejo de errores
// ============================================================

// Middleware de captura de errores no manejados
// Si alguna ruta lanza una excepción no capturada, este middleware la intercepta
// Sin esto, el servidor se caería silenciosamente
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);

  // Errores de Multer (archivo demasiado grande, etc.)
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      error: 'El archivo excede el tamaño máximo de 5MB',
    });
  }

  res.status(500).json({
    success: false,
    error: 'Error interno del servidor',
  });
});

// ============================================================
// Iniciar servidor
// ============================================================

app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📁 Frontend permitido: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
});
