// ============================================================
// Controller de Imágenes
// ============================================================
// El controller contiene la lógica de negocio para cada endpoint.
// Separa la lógica de las rutas para mantener el código organizado.
//
// Flujo de upload (método uploadImage):
// 1. Multer extrae el archivo del request → req.file.buffer
// 2. Validamos formato y peso (ya hecho por validateImage middleware)
// 3. Subimos el buffer a Cloudinary → obtenemos URL pública
// 4. Guardamos la URL + metadatos en Supabase
// 5. Respondemos al frontend con los datos de la imagen
//
// ¿Por qué este orden específico?
// - Si Cloudinary falla, NO tocamos la base de datos (consistencia)
// - Si Supabase falla, debemos limpiar la imagen de Cloudinary (rollback manual)
// - Esto sigue el patrón de "saga" en microservicios
// ============================================================

import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';
import supabase from '../config/supabase.js';

/**
 * Sube una imagen: Cloudinary → Supabase → Response
 *
 * @param {Request} req - Request con req.file (buffer de Multer)
 * @param {Response} res - Response de Express
 */
export const uploadImage = async (req, res) => {
  try {
    // Paso 1: Subir a Cloudinary
    // El buffer del archivo (en memoria) se envía directamente a Cloudinary
    // Esto es más eficiente que escribir en disco primero
    const { url, publicId } = await uploadToCloudinary(req.file.buffer);

    // Paso 2: Guardar metadatos en Supabase
    // Solo guardamos si Cloudinary fue exitoso (consistencia de datos)
    // La tabla "images" debe existir en Supabase (ver schema.sql)
    const { data, error } = await supabase
      .from('images')
      .insert([
        {
          // Nombre original del archivo (para mostrar al usuario)
          name: req.file.originalname,
          // URL pública de Cloudinary (para cargar la imagen en el frontend)
          url,
          // ID público en Cloudinary (para eliminar después si es necesario)
          public_id: publicId,
          // Tamaño del archivo en bytes (para mostrar info al usuario)
          size: req.file.size,
          // Tipo MIME (para referencia futura)
          mime_type: req.file.mimetype,
        },
      ])
      .select(); // .select() retorna el registro creado

    // Si Supabase retorna un error, lo manejamos
    if (error) {
      // ROLLBACK: Si Supabase falla, debemos eliminar la imagen de Cloudinary
      // para no dejar huérfanas imágenes en el CDN sin registro en la DB
      await deleteFromCloudinary(publicId);

      return res.status(500).json({
        success: false,
        error: 'Error al guardar los metadatos en la base de datos',
      });
    }

    // Paso 3: Responder al frontend con los datos de la imagen creada
    res.status(201).json({
      success: true,
      data: data[0], // Supabase retorna un array, tomamos el primer elemento
    });
  } catch (error) {
    // Error general: si algo inesperado falla, respondemos con 500
    console.error('Error en uploadImage:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor al procesar la imagen',
    });
  }
};

/**
 * Lista todas las imágenes guardadas en la base de datos.
 * Las ordena por fecha de creación (más recientes primero).
 *
 * @param {Request} req - Request de Express
 * @param {Response} res - Response de Express
 */
export const getImages = async (req, res) => {
  try {
    // Consultar todas las imágenes de la tabla "images"
    // .order('created_at', { ascending: false }) ordena de más reciente a más antigua
    // ¿Por qué descending? Porque lo más reciente suele ser lo más relevante para el usuario
    const { data, error } = await supabase
      .from('images')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({
        success: false,
        error: 'Error al obtener las imágenes',
      });
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Error en getImages:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor al obtener las imágenes',
    });
  }
};

/**
 * Elimina una imagen de Cloudinary y de Supabase.
 *
 * Flujo de eliminación:
 * 1. Buscamos la imagen en Supabase por su ID
 * 2. Obtenemos el public_id de Cloudinary
 * 3. Eliminamos de Cloudinary
 * 4. Eliminamos de Supabase
 *
 * ¿Por qué buscar en Supabase primero?
 * - Necesitamos el public_id de Cloudinary para eliminar la imagen
 * - El public_id solo lo tenemos guardado en la base de datos
 *
 * @param {Request} req - Request con req.params.id (ID de la imagen en Supabase)
 * @param {Response} res - Response de Express
 */
export const deleteImage = async (req, res) => {
  try {
    const { id } = req.params;

    // Paso 1: Buscar la imagen en Supabase para obtener el public_id de Cloudinary
    const { data: image, error: fetchError } = await supabase
      .from('images')
      .select('public_id')
      .eq('id', id)
      .single(); // .single() retorna un solo objeto (no array)

    if (fetchError || !image) {
      return res.status(404).json({
        success: false,
        error: 'Imagen no encontrada',
      });
    }

    // Paso 2: Eliminar de Cloudinary usando el public_id
    await deleteFromCloudinary(image.public_id);

    // Paso 3: Eliminar el registro de Supabase
    const { error: deleteError } = await supabase
      .from('images')
      .delete()
      .eq('id', id);

    if (deleteError) {
      // Si la eliminación en Supabase falla, la imagen de Cloudinary ya fue borrada
      // Esto es un problema de consistencia, pero en la práctica es raro que ocurra
      return res.status(500).json({
        success: false,
        error: 'Error al eliminar el registro de la base de datos',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Imagen eliminada correctamente',
    });
  } catch (error) {
    console.error('Error en deleteImage:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor al eliminar la imagen',
    });
  }
};
