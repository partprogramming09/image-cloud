<script setup>
// ============================================================
// Componente App.vue - Raíz de la Aplicación
// ============================================================
// Este es el componente raíz que contiene la estructura general
// de la aplicación. Usa el Composition API con <script setup>
// que es la forma más moderna y concisa de escribir componentes Vue 3.
//
// ¿Qué es <script setup>?
// - Syntax sugar que automáticamente expone las variables y funciones
//   del <script> al <template> sin necesidad de return {}
// - Las variables reactivas (ref, reactive) se desestructuran automáticamente
// - Es la forma recomendada por la comunidad Vue 3
//
// Toaster (vue-sonner):
// - Se monta UNA VEZ en el componente raíz
// - Permite que cualquier componente hijo llame a toast() para mostrar notificaciones
// - Se renderiza en un contenedor fixed position sobre todo el contenido
// ============================================================

import Gallery from './views/Gallery.vue';
import { Toaster } from 'vue-sonner';
</script>

<template>
  <!--
    Estructura general de la aplicación:
    - Toaster: contenedor de notificaciones (fixed position)
    - Header con título
    - Contenido principal con el componente Gallery
    - Footer con información del proyecto
  -->
  <div class="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
    <!--
      Toaster de vue-sonner
      - richColors: colores más vibrantes para cada tipo de notificación
      - position: posición en pantalla (esquina superior derecha)
    -->
    <Toaster :rich-colors="true" position="top-right" />

    <!-- Header -->
    <header class="border-b border-gray-700/50 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
      <div class="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <h1 class="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Image Cloud
        </h1>
        <span class="text-sm text-gray-400">Galería Cloud-Native</span>
      </div>
    </header>

    <!-- Contenido principal -->
    <main class="max-w-6xl mx-auto px-4 py-8">
      <Gallery />
    </main>

    <!-- Footer -->
    <footer class="border-t border-gray-700/50 bg-gray-900/50 backdrop-blur-sm mt-auto">
      <div class="max-w-6xl mx-auto px-4 py-4 text-center text-sm text-gray-500">
        Vue 3 + Express + Cloudinary + Supabase
      </div>
    </footer>
  </div>
</template>
