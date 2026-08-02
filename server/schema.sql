-- ============================================================
-- Esquema de Base de Datos - Supabase (PostgreSQL)
-- ============================================================
-- Este script crea la tabla "images" en Supabase para almacenar
-- los metadatos de las imágenes subidas a Cloudinary.
--
-- ¿Dónde ejecutar esto?
-- 1. Ve a tu panel de Supabase → SQL Editor
-- 2. Pega este script y ejecútalo
-- 3. La tabla quedará disponible para el cliente de Supabase en Node.js
--
-- ¿Por qué Supabase y no un ORM como Prisma/Sequelize?
-- - Supabase ya nos da el cliente y el panel de admin
-- - Para un proyecto pequeño, el ORM agrega complejidad innecesaria
-- - Si el proyecto crece, se puede migrar a Prisma sin cambiar la DB
-- ============================================================

-- Crear la tabla "images"
CREATE TABLE IF NOT EXISTS images (
  -- UUID único para cada imagen. UUID es mejor que auto-increment porque:
  -- - No expone información sobre la cantidad de registros (seguridad)
  -- - Es único globalmente (útil si se migra a otra DB)
  -- - Supabase genera el UUID automáticamente con gen_random_uuid()
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

  -- Nombre original del archivo subido por el usuario
  -- Se usa para mostrar en la interfaz (ej: "mi-foto.jpg")
  name TEXT NOT NULL,

  -- URL pública de la imagen en Cloudinary
  -- El frontend usa esta URL para cargar la imagen en <img src="...">
  url TEXT NOT NULL,

  -- ID público de la imagen en Cloudinary
  -- Se usa para eliminar la imagen de Cloudinary cuando el usuario la borra
  -- Ejemplo: "image-cloud/abc123"
  public_id TEXT NOT NULL,

  -- Tamaño del archivo original en bytes
  -- El frontend puede mostrar esto formateado (ej: "2.3 MB")
  size BIGINT NOT NULL,

  -- Tipo MIME del archivo (ej: "image/jpeg")
  -- Útil para referencia futura o validación adicional
  mime_type TEXT NOT NULL,

  -- Fecha y hora de creación del registro
  -- Se genera automáticamente con now()
  -- Supabase/PostgreSQL la maneja en servidor, no depende del cliente
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- Índices
-- ============================================================
-- Un índice en created_at para optimizar las consultas ORDER BY created_at
-- Sin este índice, cada consulta ordenada tendría que escanear toda la tabla
CREATE INDEX IF NOT EXISTS idx_images_created_at ON images(created_at DESC);

-- ============================================================
-- Política de Seguridad (Row Level Security)
-- ============================================================
-- Supabase habilita RLS por defecto. Para este proyecto, permitimos
-- acceso completo a la tabla usando la anon key.
--
-- ¿Por qué? Para un portfolio/demo, no necesitamos autenticación.
-- En producción, habría que restringir con políticas de auth.
-- ============================================================
ALTER TABLE images ENABLE ROW LEVEL SECURITY;

-- Política que permite todas las operaciones (SELECT, INSERT, DELETE)
-- a cualquier usuario (usando la anon key de Supabase)
CREATE POLICY "Allow all operations" ON images
  FOR ALL
  USING (true)
  WITH CHECK (true);
