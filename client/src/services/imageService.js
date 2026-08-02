// ============================================================
// Servicio de Imágenes (Axios)
// ============================================================
// Este módulo encapsula todas las peticiones HTTP relacionadas con imágenes.
//
// ¿Por qué separar las peticiones HTTP en un service?
// - Separación de responsabilidades: los componentes no necesitan saber
//   la URL base ni la configuración de Axios
// - Reutilización: cualquier componente puede importar uploadImage() o getImages()
// - Mantenimiento: si cambia la URL de la API, solo modificamos este archivo
// - Testeability: podemos mockear este servicio en tests unitarios
//
// Axios vs fetch():
// - Axios intercepta errores de red automáticamente (fetch no)
// - Axios retorna JSON por defecto (fetch requiere .json())
// - Axios tiene mejor soporte para uploads con progreso
// ============================================================

import axios from 'axios';

// Instancia de Axios con configuración base
// Todas las peticiones usarán esta configuración por defecto
const api = axios.create({
  // URL base del backend. En desarrollo es localhost:3001
  // En producción, sería la URL de Railway/Render/Vercel
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  // Timeout de 30 segundos: si la petición tarda más, se cancela automáticamente
  // Útil para uploads de imágenes grandes que pueden tardar en procesarse
  timeout: 30000,
});

/**
 * Sube una imagen al servidor.
 *
 * ¿Por qué usamos FormData?
 * - FormData es el formato estándar para enviar archivos por HTTP
 * - El browser lo serializa automáticamente con el header Content-Type: multipart/form-data
 * - Multer en el backend espera este formato exacto
 * - El campo "image" debe coincidir con upload.single('image') del backend
 *
 * @param {File} file - El archivo de imagen seleccionado por el usuario
 * @param {Function} onProgress - Callback opcional para recibir el progreso de subida
 * @returns {Promise<Object>} - Respuesta del servidor con los datos de la imagen
 */
export const uploadImage = async (file, onProgress) => {
  // Crear FormData y agregar el archivo
  const formData = new FormData();
  formData.append('image', file);

  return api.post('/api/images', formData, {
    headers: {
      // Nota: NO establecemos Content-Type manualmente
      // Axios lo hace automáticamente cuando detecta FormData
      // Si lo pusiéramos, sobreescribiría el boundary necesario para multipart/form-data
    },
    // onUploadProgress: callback que se ejecuta periódicamente durante la subida
    // Útil para mostrar una barra de progreso al usuario
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });
};

/**
 * Obtiene todas las imágenes del servidor.
 *
 * @returns {Promise<Object>} - Array de imágenes ordenadas por fecha
 */
export const getImages = async () => {
  return api.get('/api/images');
};

/**
 * Elimina una imagen del servidor.
 *
 * @param {string} id - UUID de la imagen en Supabase
 * @returns {Promise<Object>} - Confirmación de eliminación
 */
export const deleteImage = async (id) => {
  return api.delete(`/api/images/${id}`);
};
