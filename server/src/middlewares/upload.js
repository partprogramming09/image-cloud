// ============================================================
// Middleware de Multer - Procesamiento de Archivos
// ============================================================
// Multer es un middleware de Express para manejar multipart/form-data,
// que es el formato estándar para enviar archivos por HTTP.
//
// ¿Por qué Multer con memoryStorage?
// - memoryStorage guarda el archivo en un Buffer en RAM, NO en disco
// - Esto es crítico para arquitecturas serverless/efímeras donde el disco
//   es temporal y se borra entre despliegues
// - El buffer se pasa directamente a Cloudinary SDK (sin archivos temporales)
//
// ¿Por qué NO usamos diskStorage?
// - Los servidores modernos (AWS Lambda, Vercel, Railway) son efímeros
// - Guardar en disco crearía dependencia del sistema de archivos local
// - El buffer en memoria es más rápido y no deja residuos
// ============================================================

import multer from 'multer';
import { MAX_FILE_SIZE_BYTES } from '../config/constants.js';

// Configuración de Multer con almacenamiento en memoria
// El archivo se guardará como req.file.buffer (Buffer de Node.js)
const storage = multer.memoryStorage();

// Multer con configuración básica
// limits.fileSize se toma de constants.js
// El filtro de formatos se valida por separado en el middleware validateImage
const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
});

export default upload;
