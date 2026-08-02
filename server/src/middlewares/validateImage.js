// ============================================================
// Middleware de Validación de Imágenes
// ============================================================
// Este middleware valida que el archivo subido cumpla con los requisitos
// antes de enviarlo a Cloudinary.
//
// ¿Por qué validar en el backend SI YA validamos en el frontend?
// - El frontend es maleable: un usuario puede manipular el DOM o usar Postman
// - El backend es la última línea de defensa de seguridad
// - Validar en ambos lados sigue el principio de "defensa en profundidad"
//
// Validaciones:
// 1. Tipo MIME: debe ser image/jpeg, image/png o image/webp
// 2. Extensión: debe terminar en .jpg, .jpeg, .png o .webp
// ============================================================

// Format MIME types que aceptamos
// ¿Por qué estos tres? Son los formatos web más estándares:
// - JPEG: amplio soporte, buena compresión para fotos
// - PNG: transparencia, ideal para gráficos
// - WebP: formato moderno, mejor compresión, soportado por todos los navegadores actuales
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

// Extensiones de archivo válidas (sin punto)
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

/**
 * Middleware que valida el archivo subido antes de procesarlo.
 *
 * Express middlewares reciben (req, res, next).
 * Si la validación pasa, llamamos next() para continuar al siguiente middleware.
 * Si falla, respondemos con un error 400 (Bad Request) y NO llamamos next().
 *
 * @param {Request} req - Request de Express (req.file viene de Multer)
 * @param {Response} res - Response de Express
 * @param {Function} next - Función para continuar al siguiente middleware
 */
export const validateImage = (req, res, next) => {
  // Verificar que se haya enviado un archivo
  // Multer coloca el archivo en req.file cuando se usa upload.single('image')
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error: 'No se ha enviado ningún archivo',
    });
  }

  // Obtener la extensión del nombre original del archivo
  // Ejemplo: "foto.jpg" → "jpg"
  const extension = req.file.originalname.split('.').pop().toLowerCase();

  // Verificar que el tipo MIME sea aceptado
  // req.file.mimetype viene del header Content-Type del archivo
  const isMimeValid = ALLOWED_MIME_TYPES.includes(req.file.mimetype);

  // Verificar que la extensión sea aceptada
  const isExtValid = ALLOWED_EXTENSIONS.includes(extension);

  // Si alguna validación falla, rechazamos con error 400
  if (!isMimeValid || !isExtValid) {
    return res.status(400).json({
      success: false,
      error: `Formato no válido. Solo se permiten: ${ALLOWED_EXTENSIONS.join(', ')}`,
    });
  }

  // Todo correcto: continuamos al siguiente middleware (el controller)
  next();
};
