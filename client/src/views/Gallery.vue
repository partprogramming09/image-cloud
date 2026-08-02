<script setup>
// ============================================================
// Vista Gallery
// ============================================================
// Este componente es la vista principal de la aplicación.
// Combina el ImageUploader con la cuadrícula de imágenes.
//
// Funcionalidades:
// - Muestra el componente ImageUploader para subir nuevas imágenes
// - Lista todas las imágenes en un grid responsivo
// - Maneja estados de carga y vacío
// - Permite eliminar imágenes con confirmación
// - Muestra notificaciones con vue-sonner
//
// Flujo de datos:
// 1. Al montar el componente, carga las imágenes del backend
// 2. Cuando se sube una imagen (ImageUploader emite 'upload-success'),
//    se recarga la lista de imágenes
// 3. Cuando se elimina una imagen, se actualiza la lista localmente
// ============================================================

import { ref, onMounted } from 'vue';
import ImageUploader from '../components/ImageUploader.vue';
import { getImages, deleteImage } from '../services/imageService.js';
import { toast } from 'vue-sonner';

// ============================================================
// Estado reactivo
// ============================================================

// images: array de objetos de imagen que vienen del backend
// Cada objeto tiene: id, name, url, public_id, size, mime_type, created_at
const images = ref([]);

// isLoading: controla el estado de carga inicial
// Cuando es true, se muestra un spinner en lugar de la galería
const isLoading = ref(true);

// ============================================================
// Funciones de carga de datos
// ============================================================

/**
 * Carga todas las imágenes desde el backend.
 *
 * Se ejecuta:
 * 1. Cuando el componente se monta (onMounted)
 * 2. Después de subir una imagen exitosamente
 *
 * Flujo:
 * 1. Muestra el spinner de carga
 * 2. Hace GET /api/images
 * 3. Actualiza el array images con los datos recibidos
 * 4. Oculta el spinner
 */
const loadImages = async () => {
  isLoading.value = true;

  try {
    const response = await getImages();
    images.value = response.data.data;
  } catch (error) {
    // Si el backend no está corriendo o hay un error, mostramos un mensaje claro
    toast.error('Error al cargar las imágenes. Verifica que el servidor esté activo.');
    console.error('Error loading images:', error);
  } finally {
    // Finally se ejecuta siempre, asegurándonos de que el spinner se oculte
    isLoading.value = false;
  }
};

// ============================================================
// Funciones de eliminación
// ============================================================

/**
 * Elimina una imagen después de confirmación del usuario.
 *
 * ¿Por qué usamos window.confirm() en vez de un modal personalizado?
 * - Para un portfolio/demo, confirm() es suficiente y no agrega dependencias
 * - En producción, se usaría un modal de confirmación (shadcn-vue Dialog)
 *
 * Flujo:
 * 1. Muestra confirmación al usuario
 * 2. Si confirma, envía DELETE /api/images/:id
 * 3. Elimina la imagen del array local (sin recargar todo)
 * 4. Muestra notificación de éxito
 *
 * @param {string} id - UUID de la imagen a eliminar
 */
const handleDelete = async (id) => {
  // Confirmación antes de eliminar
  const confirmed = window.confirm('¿Estás seguro de que quieres eliminar esta imagen?');
  if (!confirmed) return;

  try {
    await deleteImage(id);

    // Actualización optimista: eliminamos la imagen del array local
    // en vez de recargar toda la lista. Esto es más rápido y eficiente.
    // Si la eliminación fallara en el servidor, el usuario vería la imagen
    // desaparecer y luego reaparecer al recargar.
    images.value = images.value.filter((img) => img.id !== id);

    toast.success('Imagen eliminada correctamente');
  } catch (error) {
    toast.error('Error al eliminar la imagen');
    console.error('Error deleting image:', error);
  }
};

// ============================================================
// Ciclo de vida
// ============================================================

// onMounted: se ejecuta cuando el componente se monta en el DOM
// Es el equivalente a componentDidMount() en React
// Aquí cargamos las imágenes iniciales
onMounted(() => {
  loadImages();
});

/**
 * Formatea el tamaño de archivo de bytes a una unidad legible.
 *
 * @param {number} bytes - Tamaño en bytes
 * @returns {string} - Tamaño formateado (ej: "2.3 MB", "450 KB")
 */
const formatSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Formatea una fecha ISO a formato legible en español.
 *
 * @param {string} dateStr - Fecha en formato ISO (viene de Supabase)
 * @returns {string} - Fecha formateada (ej: "2 ago 2026, 14:30")
 */
const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
</script>

<template>
  <div class="space-y-8">
    <!-- Sección de subida de imágenes -->
    <section>
      <h2 class="text-xl font-semibold text-gray-200 mb-4">Subir nueva imagen</h2>
      <!--
        ImageUploader emite 'upload-success' cuando una imagen se sube correctamente.
        Escuchamos este evento para recargar la galería.
      -->
      <ImageUploader @upload-success="loadImages" />
    </section>

    <!-- Sección de galería -->
    <section>
      <h2 class="text-xl font-semibold text-gray-200 mb-4">
        Galería
        <!-- Contador de imágenes -->
        <span v-if="!isLoading" class="text-sm font-normal text-gray-500 ml-2">
          ({{ images.length }} {{ images.length === 1 ? 'imagen' : 'imágenes' }})
        </span>
      </h2>

      <!-- Estado de carga: spinner mientras se cargan las imágenes -->
      <div v-if="isLoading" class="flex justify-center items-center py-20">
        <svg class="w-10 h-10 text-blue-400 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>

      <!-- Estado vacío: cuando no hay imágenes -->
      <div
        v-else-if="images.length === 0"
        class="text-center py-20 text-gray-500"
      >
        <svg class="w-16 h-16 mx-auto mb-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <p class="text-lg">No hay imágenes todavía</p>
        <p class="text-sm mt-1">Sube tu primera imagen usando el formulario de arriba</p>
      </div>

      <!-- Grid de imágenes -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <!--
          Cada imagen se muestra en una tarjeta con:
          - Imagen preview (cargada desde Cloudinary)
          - Nombre del archivo
          - Fecha de subida
          - Tamaño
          - Botón de eliminar
        -->
        <div
          v-for="image in images"
          :key="image.id"
          class="group relative bg-gray-800 rounded-xl overflow-hidden border border-gray-700/50 hover:border-gray-600 transition-all duration-300 hover:shadow-xl hover:shadow-black/20"
        >
          <!-- Imagen preview -->
          <div class="aspect-square overflow-hidden bg-gray-900">
            <img
              :src="image.url"
              :alt="image.name"
              class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          </div>

          <!-- Información de la imagen -->
          <div class="p-4">
            <p class="text-sm font-medium text-gray-200 truncate" :title="image.name">
              {{ image.name }}
            </p>
            <div class="flex items-center justify-between mt-2 text-xs text-gray-500">
              <span>{{ formatDate(image.created_at) }}</span>
              <span>{{ formatSize(image.size) }}</span>
            </div>
          </div>

          <!-- Botón de eliminar (aparece en hover) -->
          <button
            @click="handleDelete(image.id)"
            class="absolute top-3 right-3 p-2 bg-red-600/80 hover:bg-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 backdrop-blur-sm"
            title="Eliminar imagen"
          >
            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
