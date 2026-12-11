// ============================================================
// Plugin de Vite: renderiza el HTML estático desde src/data/empresa.json.
//
// En los .html, un marcador <!--@nombre--> se reemplaza por el resultado
// de la función `nombre` exportada en src/render/secciones.js.
// Corre en orden 'pre', así Vite procesa después las rutas de imágenes
// que inyectamos (hash de assets incluido).
// ============================================================
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const RAIZ = resolve(import.meta.dirname, '..');
const DATOS = resolve(RAIZ, 'src/data/empresa.json');
const SECCIONES = resolve(RAIZ, 'src/render/secciones.js');

function leerDatos() {
  return JSON.parse(readFileSync(DATOS, 'utf8'));
}

/** Recorre el JSON y junta todo lo marcado con validar: true. */
export function pendientes(datos) {
  const out = [];
  (function walk(nodo, ruta) {
    if (Array.isArray(nodo)) return nodo.forEach((n, i) => walk(n, `${ruta}[${i}]`));
    if (nodo && typeof nodo === 'object') {
      if (nodo.validar === true) out.push({ ruta, nota: nodo.notaValidacion ?? nodo.emailNota ?? '' });
      for (const [k, v] of Object.entries(nodo)) walk(v, ruta ? `${ruta}.${k}` : k);
    }
  })(datos, '');
  return out;
}

export default function renderHtml() {
  let esBuild = false;
  return {
    name: 'activos-render-html',
    configResolved(cfg) {
      esBuild = cfg.command === 'build';
    },
    configureServer(server) {
      // En dev, cualquier cambio en datos o plantillas recarga la página.
      server.watcher.add([DATOS, SECCIONES]);
      server.watcher.on('change', (f) => {
        if (f === DATOS || f.startsWith(resolve(RAIZ, 'src/render'))) server.ws.send({ type: 'full-reload' });
      });
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const datos = leerDatos();
        // Import con query de tiempo: en dev siempre toma la versión nueva.
        const mod = await import(`${pathToFileURL(SECCIONES).href}?t=${Date.now()}`);
        return html.replace(/<!--@([a-zA-Z0-9]+)-->/g, (_, nombre) => {
          if (typeof mod[nombre] !== 'function') throw new Error(`Marcador sin render: @${nombre}`);
          return mod[nombre](datos);
        });
      },
    },
    buildEnd() {
      if (!esBuild) return;
      const lista = pendientes(leerDatos());
      if (lista.length) {
        console.warn(`\n⚠  ${lista.length} datos pendientes de validación (ver PENDIENTES.md):`);
        for (const p of lista) console.warn(`   · ${p.ruta}`);
      }
    },
  };
}
