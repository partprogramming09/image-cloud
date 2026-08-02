<script setup>
// ============================================================
// Componente ImageUploader
// ============================================================
// Componente de subida de imágenes con Drag & Drop.
//
// Funcionalidades:
// - Zona de Drag & Drop para arrastrar archivos
// - Botón para seleccionar archivos manualmente
// - Validación en cliente (formato y peso antes de enviar al servidor)
// - Estado de carga durante la subida (spinner + botón deshabilitado)
// - Notificaciones de éxito/error con vue-sonner
//
// ¿Por qué validamos en el cliente Y en el servidor?
// - Cliente: mejor UX (error inmediato sin esperar al servidor)
// - Servidor: seguridad (el cliente es maleable, el servidor no)
//
// Flujo de subida:
// 1. Usuario arrastra/selecciona archivo
// 2. Validación cliente: formato (.jpg/.png/.webp) + peso (5MB max)
// 3. Se crea FormData y se envía al backend via Axios
// 4. Se muestra spinner mientras se sube
// 5. Se muestra notificación de éxito/error con Sonner
// ============================================================

import { ref } from 'vue';
import { uploadImage } from '../services/imageService.js';
import { toast } from 'vue-sonner';

// Props: el componente padre puede pasarle eventos personalizados
const emit = defineEmits(['upload-success']);

// ============================================================
// Estado reactivo del componente
// ============================================================

// isDragging: controla el estado visual de la zona de drag & drop
// Cuando es true, la zona se resalta para indicar que se puede soltar el archivo
const isDragging = ref(false);

// isUploading: controla el estado de carga durante la subida
// Cuando es true, se muestra spinner y se deshabilita el botón
const isUploading = ref(false);

// ============================================================
// Constantes de validación
// ============================================================

// Formatos MIME aceptados
// Deben coincidir con ALLOWED_MIME_TYPES del backend
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Tamaño máximo en megabytes
// Debe coincidir con limits.fileSize del backend (5MB)
const MAX_SIZE_MB = 5;

// ============================================================
// Funciones de validación en cliente
// ============================================================

/**
 * Valida que el archivo sea de un formato aceptado.
 *
 * @param {File} file - Archivo a validar
 * @returns {boolean} - true si el formato es válido
 */
const isValidType = (file) => ACCEPTED_TYPES.includes(file.type);

/**
 * Valida que el archivo no exceda el tamaño máximo.
 *
 * @param {File} file - Archivo a validar
 * @returns {boolean} - true si el peso es válido
 */
const isValidSize = (file) => file.size <= MAX_SIZE_MB * 1024 * 1024;

// ============================================================
// Manejadores de eventos de Drag & Drop
// ============================================================

/**
 * Se ejecuta cuando un archivo entra en la zona de drag.
 * Preparamos el estado visual para indicar que se puede soltar.
 */
const onDragEnter = (e) => {
  e.preventDefault();
  isDragging.value = true;
};

/**
 * Se ejecuta mientras el archivo está sobre la zona de drag.
 * Prevenimos el comportamiento por defecto del navegador (abrir el archivo).
 */
const onDragOver = (e) => {
  e.preventDefault();
};

/**
 * Se ejecuta cuando el archivo sale de la zona de drag.
 * Restauramos el estado visual normal.
 */
const onDragLeave = (e) => {
  e.preventDefault();
  isDragging.value = false;
};

/**
 * Se ejecuta cuando el usuario suelta un archivo en la zona de drag.
 * Extraemos el primer archivo del DataTransfer y lo procesamos.
 */
const onDrop = (e) => {
  e.preventDefault();
  isDragging.value = false;

  const files = e.dataTransfer.files;
  if (files.length > 0) {
    handleFile(files[0]);
  }
};

// ============================================================
// Lógica de subida de archivos
// ============================================================

/**
 * Procesa un archivo validándolo y subiéndolo al servidor.
 *
 * Flujo completo:
 * 1. Validar formato → error si no es válido
 * 2. Validar peso → error si excede 5MB
 * 3. Crear FormData con el archivo
 * 4. Enviar al backend via Axios
 * 5. Notificar éxito/error
 * 6. Emitir evento al componente padre para que actualice la galería
 *
 * @param {File} file - Archivo a procesar
 */
const handleFile = async (file) => {
  // Validación de formato en cliente
  // Si el formato no es válido, mostramos error y NO continuamos
  if (!isValidType(file)) {
    toast.error('Formato no válido. Solo se permiten archivos JPG, PNG y WebP.');
    return;
  }

  // Validación de peso en cliente
  // Si el archivo pesa más de 5MB, mostramos error y NO continuamos
  if (!isValidSize(file)) {
    toast.error(`El archivo excede el tamaño máximo de ${MAX_SIZE_MB}MB.`);
    return;
  }

  // Iniciar estado de carga
  // Esto deshabilita el botón y muestra el spinner
  isUploading.value = true;

  try {
    // Enviar archivo al backend
    // uploadImage() crea el FormData internamente y usa Axios para la petición
    const response = await uploadImage(file);

    // Notificación de éxito
    // vue-sonner muestra una notificación toast elegante en la esquina
    toast.success('¡Imagen subida correctamente!');

    // Emitir evento al componente padre (Gallery)
    // Gallery escucha este evento para actualizar la lista de imágenes
    emit('upload-success');
  } catch (error) {
    // Manejo de errores del servidor
    // El backend retorna mensajes de error específicos en error.response.data.error
    const message =
      error.response?.data?.error || 'Error al subir la imagen. Intenta de nuevo.';
    toast.error(message);
  } finally {
    // Finally: se ejecuta SIEMPRE, tanto en éxito como en error
    // Restauramos el estado de carga para que el usuario pueda subir otra imagen
    isUploading.value = false;
  }
};

/**
 * Se ejecuta cuando el usuario selecciona un archivo desde el input.
 * Extraemos el primer archivo y lo procesamos.
 */
const onFileSelect = (e) => {
  const files = e.target.files;
  if (files.length > 0) {
    handleFile(files[0]);
  }
  // Resetear el input para permitir seleccionar el mismo archivo otra vez
  // Sin esto, el evento change no se dispararía si el usuario selecciona
  // el mismo archivo dos veces seguidas
  e.target.value = '';
};
</script>

<template>
  <!--
    Zona de Drag & Drop
    - change dinámico: cuando isDragging es true, la zona se resalta
    - isUploading: deshabilita la interacción durante la subida
  -->
  <div
    @dragenter="onDragEnter"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
    :class="[
      'relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300',
      isDragging
        ? 'border-blue-400 bg-blue-500/10 scale-[1.02]'
        : 'border-gray-600 hover:border-gray-500 hover:bg-gray-800/30',
      isUploading && 'pointer-events-none opacity-60',
    ]"
  >
    <!-- Contenido de la zona de drag -->
    <div class="flex flex-col items-center gap-4">
      <!-- Icono de upload (SVG inline) -->
      <div class="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center">
        <!-- Spinner de carga: se muestra solo durante la subida -->
        <svg
          v-if="isUploading"
          class="w-8 h-8 text-blue-400 animate-spin"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        <!-- Icono de nube: se muestra cuando NO está subiendo -->
        <svg
          v-else
          class="w-8 h-8 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
      </div>

      <!-- Texto principal -->
      <div>
        <p class="text-lg font-medium text-gray-200">
          {{ isUploading ? 'Subiendo imagen...' : 'Arrastra tu imagen aquí' }}
        </p>
        <p class="text-sm text-gray-500 mt-1">
          o haz clic en el botón para seleccionar
        </p>
      </div>

      <!-- Botón de selección de archivo -->
      <label
        :class="[
          'inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 cursor-pointer',
          isUploading
            ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-500 text-white hover:shadow-lg hover:shadow-blue-500/25',
        ]"
      >
        <!-- Icono de upload -->
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
          />
        </svg>
        {{ isUploading ? 'Subiendo...' : 'Seleccionar imagen' }}

        <!--
          Input de archivo oculto
          - El label actúa como botón visual para este input
          - accept: filtramos el explorador de archivos para solo mostrar imágenes
          - onChange: procesamos el archivo seleccionado
        -->
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          class="hidden"
          @change="onFileSelect"
          :disabled="isUploading"
        />
      </label>

      <!-- Información de formatos aceptados -->
      <p class="text-xs text-gray-600">
        Formatos: JPG, PNG, WebP | Tamaño máximo: {{ MAX_SIZE_MB }}MB
      </p>
    </div>
  </div>
</template>
