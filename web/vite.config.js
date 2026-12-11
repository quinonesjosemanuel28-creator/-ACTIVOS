import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import renderHtml from './plugins/render-html.js';

export default defineConfig({
  // Rutas relativas: el build funciona en la raíz o en subcarpetas del hosting.
  base: './',
  // PostCSS inline vacío: evita que Vite herede el postcss.config.js del
  // dashboard que vive en la raíz del repositorio.
  css: { postcss: { plugins: [] } },
  // Genera el HTML estático desde src/data/empresa.json (ver plugins/).
  plugins: [renderHtml()],
  build: {
    rollupOptions: {
      // Una entrada por página. Para sumar una página (unidad, país, prensa):
      // crear el .html con sus marcadores <!--@...--> y agregarlo acá.
      input: {
        main: resolve(__dirname, 'index.html'),
        privacidad: resolve(__dirname, 'privacidad.html'),
        terminos: resolve(__dirname, 'terminos.html'),
        legal: resolve(__dirname, 'legal.html'),
      },
      output: {
        // Three.js en su propio chunk: se carga diferido solo si el hero 3D monta.
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('node_modules/gsap')) return 'gsap';
        },
      },
    },
  },
});
