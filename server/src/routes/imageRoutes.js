// ============================================================
// Rutas de Imágenes
// ============================================================
// Las rutas definen los endpoints de la API REST y asocian cada URL
// con su middleware y controller correspondiente.
//
// Estructura de cada ruta:
// router.METHOD('/path', middleware1, middleware2, controller)
//
// Flujo de una petición POST /api/images:
// 1. upload.single('image') → Multer extrae el archivo del FormData
// 2. validateImage → Verifica formato y peso del archivo
// 3. uploadImage → Sube a Cloudinary, guarda en Supabase, responde
//
// ¿Por qué separamos middlewares de controllers?
// - Reutilización: validateImage puede usarse en otras rutas
// - Testeability: podemos testear el controller sin pasar por Multer
// - Claridad: cada pieza tiene una sola responsabilidad
// ============================================================

import { Router } from 'express';
import upload from '../middlewares/upload.js';
import { validateImage } from '../middlewares/validateImage.js';
import { uploadImage, getImages, deleteImage } from '../controllers/imageController.js';

const router = Router();

/**
 * POST /api/images
 * Sube una nueva imagen.
 *
 * - upload.single('image'): Multer procesa un solo campo llamado "image"
 *   del FormData. El archivo queda en req.file
 * - validateImage: Verifica que el archivo sea una imagen válida
 * - uploadImage: Lógica de subida a Cloudinary + guardado en Supabase
 *
 * El campo en el FormData debe llamarse "image" (coincide con upload.single('image'))
 */
router.post('/', upload.single('image'), validateImage, uploadImage);

/**
 * GET /api/images
 * Lista todas las imágenes.
 *
 * No necesita middlewares porque es solo una lectura de la base de datos.
 * El frontend llama a este endpoint al cargar la galería.
 */
router.get('/', getImages);

/**
 * DELETE /api/images/:id
 * Elimina una imagen por su ID.
 *
 * :id es un parámetro de ruta que contiene el UUID de la imagen en Supabase.
 * El controller busca la imagen, la elimina de Cloudinary y de Supabase.
 */
router.delete('/:id', deleteImage);

export default router;
