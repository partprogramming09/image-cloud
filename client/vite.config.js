// ============================================================
// Configuración de Vite
// ============================================================
// Vite es el bundler y dev server para el frontend.
//
// ¿Por qué Vite sobre Webpack?
// - Vite es significativamente más rápido en desarrollo (HMR instantáneo)
// - Usa ES Modules nativos del navegador (sin bundle en dev)
// - Configuración mínima para Vue 3
//
// Plugin @vitejs/plugin-vue:
// - Habilita soporte de .vue files (Single File Components)
// - Transforma <template>, <script> y <style> a JavaScript
// ============================================================

import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
  ],
  server: {
    // Puerto del dev server del frontend
    // Debe coincidir con CLIENT_URL en el .env del backend (para CORS)
    port: 5173,
  },
});
