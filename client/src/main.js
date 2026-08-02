// ============================================================
// Punto de Entrada de la Aplicación
// ============================================================
// Este archivo se ejecuta primero en el frontend.
// Su responsabilidad es:
// 1. Importar las dependencias necesarias
// 2. Crear la instancia de Vue
// 3. Montar la app en el DOM
//
// ¿Por qué importamos estilos aquí?
// - Los estilos globales (Tailwind) se importan una vez en el entry point
// - Cada componente importa sus propios estilos scoped si los necesita
// ============================================================

import { createApp } from 'vue';
import App from './App.vue';

// Importar estilos globales de Tailwind CSS
// El prefijo @import indica que es un archivo CSS (no JS)
// Tailwind procesa estos estilos y genera las clases utilitarias
import './assets/main.css';

// Crear la instancia de Vue y montarla en el DOM
// #app coincide con el div en index.html
createApp(App).mount('#app');
