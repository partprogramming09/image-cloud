// ============================================================
// Configuración de Supabase
// ============================================================
// Supabase es una plataforma que proporciona una base de datos PostgreSQL
// en la nube con una API REST y Realtime integrada.
//
// ¿Por qué Supabase sobre MongoDB Atlas?
// - PostgreSQL es relacional: ideal para datos estructurados (metadatos de imagen)
// - Supabase incluye autenticación, storage y realtime (escalable en el futuro)
// - El cliente oficial @supabase/supabase-js es ligero y bien documentado
// - Ofrece un panel de admin (Dashboard) para inspeccionar datos fácilmente
//
// Flujo: Backend guarda metadatos → Supabase los almacena en PostgreSQL
// ============================================================

import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

// Cargar variables de entorno desde .env
config();

// Validar que las variables de entorno estén definidas
// Si falta alguna, lanzamos un error claro para fallar rápido
// (fail-fast pattern: mejor fallar al inicio que durante una operación crítica)
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  throw new Error(
    'Faltan variables de entorno de Supabase. ' +
    'Verifica SUPABASE_URL y SUPABASE_ANON_KEY en tu archivo .env'
  );
}

// Crear el cliente de Supabase
// Este cliente se usa para hacer queries a la base de datos
// y cualquier otra operación con la API de Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export default supabase;
