# Image Cloud

Aplicación web Full-Stack para gestión de imágenes con arquitectura cloud-native. Las imágenes se suben a **Cloudinary** (Object Storage) y los metadatos se guardan en **Supabase** (PostgreSQL).

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | Vue 3 (Composition API) + Vite + Tailwind CSS |
| Notificaciones | vue-sonner |
| Backend | Node.js + Express 5 |
| Almacenamiento | Cloudinary SDK (CDN global) |
| Base de datos | Supabase (PostgreSQL) |
| HTTP Client | Axios |

## Características

- **Drag & Drop** para subir imágenes con validación en cliente (formato y peso)
- **Grid responsivo** de imágenes con preview, nombre, fecha y tamaño
- **Eliminación** con confirmación y actualización optimista
- **Notificaciones toast** para éxito/error
- **Spinner** durante la carga y subida de imágenes
- **Validación dual**: cliente (UX) + servidor (seguridad)
- **Rollback automático**: si Supabase falla después de subir a Cloudinary, la imagen se borra del CDN

## Requisitos

- Node.js 18+
- Cuenta en [Cloudinary](https://cloudinary.com) (plan gratuito)
- Cuenta en [Supabase](https://supabase.com) (plan gratuito)

## Instalación

```bash
# Clonar el repositorio
git clone <url>
cd image-cloud

# Instalar dependencias del frontend
cd client && npm install && cd ..

# Instalar dependencias del backend
cd server && npm install && cd ..
```

## Configuración

```bash
# Copiar plantilla de variables de entorno
cp server/.env.example server/.env
```

Editar `server/.env` con tus credenciales:

```env
PORT=3001
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret

SUPABASE_URL=tu_supabase_url
SUPABASE_ANON_KEY=tu_supabase_anon_key
```

### Configurar Supabase

1. Crear un proyecto en [Supabase](https://app.supabase.com)
2. Ir a **SQL Editor**
3. Pegar y ejecutar el contenido de `server/schema.sql`

## Ejecución

```bash
# Terminal 1: Backend
cd server
npm run dev

# Terminal 2: Frontend
cd client
npm run dev
```

Abrir http://localhost:5173

## API

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/api/images` | Listar todas las imágenes |
| `POST` | `/api/images` | Subir imagen (multipart, campo `image`) |
| `DELETE` | `/api/images/:id` | Eliminar imagen por UUID |

## Estructura del Proyecto

```
image-cloud/
├── client/                          # Frontend Vue 3
│   ├── public/vite.svg              # Favicon
│   ├── src/
│   │   ├── components/
│   │   │   └── ImageUploader.vue    # Drag & Drop + validación + spinner
│   │   ├── views/
│   │   │   └── Gallery.vue         # Grid de imágenes + eliminar
│   │   ├── services/
│   │   │   └── imageService.js     # Capa Axios (upload, list, delete)
│   │   ├── assets/main.css         # Import de Tailwind
│   │   ├── App.vue                 # Raíz + Toaster
│   │   └── main.js                 # Entry point
│   ├── index.html
│   └── vite.config.js
│
├── server/                          # Backend Node.js
│   ├── .env.example                # Plantilla de variables de entorno
│   ├── schema.sql                  # Esquema de Supabase
│   ├── src/
│   │   ├── config/
│   │   │   ├── cloudinary.js       # SDK Cloudinary (upload/delete stream)
│   │   │   └── supabase.js         # Cliente Supabase
│   │   ├── controllers/
│   │   │   └── imageController.js  # Upload → Cloudinary → Supabase
│   │   ├── middlewares/
│   │   │   ├── upload.js           # Multer memoryStorage
│   │   │   └── validateImage.js    # Validación formato/peso
│   │   ├── routes/
│   │   │   └── imageRoutes.js      # POST / GET / DELETE /api/images
│   │   └── app.js                  # Express + CORS + rutas
│   └── package.json
│
└── AGENTS.md                        # Guía para agentes de código
```

## Flujo de Subida

```
1. Usuario arrastra/selecciona archivo
2. Validación cliente: formato (.jpg/.png/.webp) + peso (5MB max)
3. Axios envía FormData al backend
4. Multer extrae el buffer en memoria
5. validateImage middleware verifica formato/peso otra vez
6. Cloudinary SDK sube el buffer → retorna URL pública
7. Supabase guarda metadatos (URL, nombre, tamaño, etc.)
8. Backend responde con los datos de la imagen
9. Frontend actualiza la galería y muestra notificación
```

## Licencia

Proyecto personal para portafolio.
