// ============================================================
// Configuración de Cloudinary
// ============================================================
// Cloudinary es un servicio CDN especializado en transformación y almacenamiento
// de imágenes. Usamos su SDK oficial para Node.js.
//
// ¿Por qué Cloudinary?
// - Ofrece transformaciones on-the-fly (resize, crop, formatos optimizados)
// - CDN global para entrega rápida de imágenes
// - Plan gratuito generoso (25GB storage, 25GB bandwidth/mes)
//
// Flujo: Backend recibe imagen → Cloudinary la almacena → retorna URL pública
// ============================================================

import { v2 as cloudinary } from 'cloudinary';
import { config } from 'dotenv';

// Cargar variables de entorno desde .env
config();

// Configurar el SDK de Cloudinary con las credenciales del entorno
//Estas credenciales se obtienen al crear una cuenta en cloudinary.com
// y se almacenan en .env por seguridad (nunca en código fuente)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Sube un buffer de imagen a Cloudinary.
 *
 * ¿Por qué usamos upload_stream en vez de upload?
 * - Porque Multer procesa el archivo en memoria (no en disco), lo que nos da
 *   un Buffer. upload_stream acepta un stream, mientras que upload espera
 *   una ruta de archivo físico.
 *
 * @param {Buffer} fileBuffer - El archivo imagen como buffer en memoria
 * @param {string} folder - Carpeta en Cloudinary donde se guardará (opcional)
 * @returns {Promise<Object>} - Objeto con la URL pública y el public_id
 */
export const uploadToCloudinary = (fileBuffer, folder = 'image-cloud') => {
  return new Promise((resolve, reject) => {
    // Creamos un stream de escritura que envía el buffer a Cloudinary
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,                          // Carpeta organizadora en Cloudinary
        resource_type: 'image',          // Forzamos tipo imagen (rechaza otros tipos)
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'], // Filtro de formatos
      },
      (error, result) => {
        // Callback que se ejecuta cuando Cloudinary termina de procesar
        if (error) {
          // Si Cloudinary falla, propagamos el error para que el controller
          // maneje la respuesta de error al cliente
          return reject(error);
        }
        // Éxito: retornamos la URL pública y el ID para referencia futura
        resolve({
          url: result.secure_url,      // URL HTTPS (segura, necesaria para el frontend)
          publicId: result.public_id,  // ID único en Cloudinary (para eliminar después)
        });
      }
    );

    // Conectamos el buffer al stream de upload
    // Convertimos el buffer a un readable stream y lo "pipeamos" al uploadStream
    uploadStream.end(fileBuffer);
  });
};

/**
 * Elimina una imagen de Cloudinary por su public_id.
 *
 * ¿Por qué necesitamos eliminar?
 * - Si el usuario borra una imagen de la galería, también debemos borrarla
 *   de Cloudinary para no consumir almacenamiento innecesariamente.
 *
 * @param {string} publicId - El public_id de la imagen en Cloudinary
 * @returns {Promise<Object>} - Resultado de la eliminación
 */
export const deleteFromCloudinary = async (publicId) => {
  return cloudinary.uploader.destroy(publicId);
};

export default cloudinary;
