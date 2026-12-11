# Web institucional +Activos Holding — contexto para Claude

Sitio de plusactivosholding.com. Vive en la carpeta `web/` de la rama
`claude/epic-carson-7520ho` (y ramas que salen de ella). El resto del repo es el
dashboard contable: **no se toca desde acá**.

## Reglas duras

1. **Los datos viven en `src/data/empresa.json`.** Nunca escribas cifras, nombres, cargos ni países a mano en el HTML o en las plantillas.
2. **No inventes nada.** Ni métricas, ni testimonios, ni funciones, ni países, ni alianzas. Lo no confirmado va con `"validar": true` + `notaValidacion` y se anota en `PENDIENTES.md`.
3. **Separar hoy de mañana.** Todo lo que se muestra lleva su estado: operativa / en desarrollo / visión. La Visión 2030 es dirección estratégica, no compromiso.
4. **Nada confidencial.** Sin facturación, precios, condiciones de inversión, valuaciones ni estructura accionaria. La sección de inversores abre conversaciones privadas; no es oferta pública.
5. **Testimonios y fotos de personas solo con autorización.**
6. **No publicar sin autorización.** `deploy-web` es lo que está en producción.

## Marca y tono

- Manual de Marca v1.0: navy `#0A1F44`, dorado `#B8902F`/`#C9A961`, blanco cálido `#F8F7F3`, carbón `#15171F`. Proporción 60·30·10. Satoshi como única tipografía.
- Colores por unidad: Academy dorado, Legal & Contable verde `#24503C`, Tecnología teal `#2BB89C`, Financiera azul `#3F65A6`. Para texto chico usar `colorTexto` (contraste AA).
- Copy en **español neutro con tuteo** (no voseo). Institucional, sin promesas económicas ni estética de infoproducto.
- Eslogan: «Creando libertad.»

## Técnica

- `npm run build` debe terminar sin errores; la lista de pendientes en consola es informativa.
- Las plantillas (`src/render/secciones.js`) son funciones puras que corren en Node durante el build: escapar todo texto con `esc()`.
- Mejora progresiva: el sitio tiene que leerse completo sin JavaScript (cifras reales en el HTML, unidades visibles, formulario que postea).
- Accesibilidad objetivo WCAG 2.2 AA: verificar con axe-core antes de entregar.
- Motion: solo `transform`/`opacity`; nada se carga con `prefers-reduced-motion`. GSAP y Three.js solo en la escena 3D de desktop.
- Probar el formulario con `php -S 127.0.0.1:8080 -t dist` (en `npm run dev` no hay PHP).
