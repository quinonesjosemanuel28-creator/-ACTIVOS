# +Activos Holding — Web institucional v3

Sitio institucional de **plusactivosholding.com**: posiciona a +Activos como
holding financiero y tecnológico frente a empresarios, aliados e inversores.
Manual de Marca v1.0 · Satoshi · Vite + HTML/CSS/JS vanilla.

> Antes de publicar, revisar **[PENDIENTES.md](./PENDIENTES.md)**: hay 4 puntos que bloquean la publicación (el más urgente: el mail de contacto actual rebota).

## Stack

- **Vite 5**, build estático en `/dist` para Hostinger (Apache + PHP).
- **HTML generado en el build** desde `src/data/empresa.json` (plugin propio, sin dependencias).
- **CSS propio** (design system en `src/styles.css`), mobile-first.
- **JS vanilla** con mejora progresiva. Motion 2D sin librerías (IntersectionObserver + CSS).
- **Three.js + GSAP** solo para la escena 3D del hero, en desktop, cargada cuando el navegador está libre.
- **PHP** para el formulario (`public/api/contacto.php`).

```bash
npm install
npm run dev       # http://localhost:5173 (el formulario necesita PHP: probar con el build)
npm run build     # → /dist, y lista en consola los datos pendientes de validación
php -S 127.0.0.1:8080 -t dist   # prueba local completa, formulario incluido
```

## Arquitectura

```
web/
├── index.html              Cáscara: <head> + marcadores <!--@seccion-->
├── privacidad.html · terminos.html · legal.html
├── plugins/render-html.js  Reemplaza cada <!--@x--> por secciones.js#x(datos)
├── src/
│   ├── data/empresa.json   ÚNICA fuente de datos corporativos y métricas
│   ├── data/latam-map.json Contornos del mapa (Natural Earth 110m, generado)
│   ├── render/secciones.js Plantillas puras: datos → HTML
│   ├── main.js             Navegación, contadores, tabs, mapa, formulario, analítica
│   ├── motion.js           Reveals y líneas de scroll (sin dependencias)
│   ├── hero3d.js           Escena 3D del «+» (Three.js)
│   └── styles.css          Design system
├── public/api/contacto.php Endpoint del formulario
└── server-config/          Ejemplo de configuración privada del servidor
```

**Regla de datos:** ningún número, nombre o cargo se escribe a mano en el HTML.
Se edita `empresa.json` y se rebuildea. Lo que no está confirmado lleva
`"validar": true` y una `notaValidacion`; el build lo lista.

**Agregar una página** (unidad, país, prensa, blog): crear el `.html` con los
marcadores que necesite, sumar sus funciones en `secciones.js` y su entrada en
`vite.config.js → build.rollupOptions.input`, y agregarla al `sitemap.xml`.

## Arquitectura de información (home)

| # | Sección | Ancla | Objetivo |
|---|---|---|---|
| 01 | Hero | `#inicio` | Posicionamiento y dos CTA: ecosistema / alianzas |
| 02 | Cifras | `#cifras` | Autoridad con 5 indicadores fechados |
| — | ¿Por dónde empezar? | — | 4 recorridos por perfil → formulario con perfil preseleccionado |
| 03 | El problema | `#problema` | 6 desafíos del mercado, cada uno vinculado a la unidad que lo resuelve; datos del Banco Mundial con fuente |
| 04 | Ecosistema | `#ecosistema` | Recorrido en 4 pasos + ficha completa por unidad (pestañas accesibles) |
| 05 | Tecnología e IA | `#tecnologia` | Evolución gestión → inteligencia → infraestructura; funciones por estado |
| 06 | Presencia | `#presencia` | Mapa interactivo y lista por nivel de presencia |
| 07 | Historia | `#nosotros` | Relato del fundador, cita, línea de tiempo, propósito, misión, visión y valores |
| 08 | Liderazgo | `#liderazgo` | Fundadores con foto + dirección |
| 09 | Comunidad | `#comunidad` | Encuentros, bootcamp, dato de impacto; testimonios cuando estén autorizados |
| 10 | Visión 2030 | `#vision` | 4 etapas con estado (en curso / en desarrollo / visión) |
| 11 | Alianzas e inversores | `#alianzas` | Tesis, perfiles de aliado, CTA institucional, aviso de no-oferta pública |
| 12 | Contacto | `#contacto` | Formulario segmentado en 6 perfiles |
| 13 | Footer | — | Unidades, navegación, legales, año dinámico |

Menú: Ecosistema · Tecnología · Presencia · Nosotros · Visión 2030 · Alianzas e inversores · **Contacto** (botón). Hamburguesa por debajo de 1100 px.

## Design system

| Token | Valor | Uso |
|---|---|---|
| `--navy` | `#0A1F44` | Color dominante (60%) |
| `--warm-white` / `--paper` | `#F8F7F3` / `#FFF` | Fondos (30%) |
| `--gold` / `--gold-light` | `#B8902F` / `#C9A961` | Acento (10%), botón principal |
| `--gold-ink` | `#8A6A1C` | Dorado para texto chico sobre claro (contraste AA) |
| Unidades | Academy `#B8902F` · Legal `#24503C` · Tecnología `#2BB89C` · Financiera `#3F65A6` | Barras y puntos; para texto se usa `colorTexto` de cada unidad |
| Estados | Operativa `#1E7A52` · En desarrollo `#8A6A1C` · Visión `#3F65A6` | Badges y etapas |

- **Tipografía:** Satoshi variable (300–900). Títulos 900, cuerpo 400, eyebrows 700 en versalitas con tracking.
- **Espaciado:** escala de 4 (`--s-1` a `--s-9`); secciones de 64 px (mobile) a 96 px (desktop).
- **Componentes:** `.btn` (light, outline, gold, navy, ghost, sm), `.badge` por estado, `.eyebrow`, `.path`, `.unit`, `.fact`, `.chip`, `.stage`, `.map`.
- **Breakpoints:** 640 · 900 · 1100 px. Mobile-first.
- **Movimiento:** solo `transform` y `opacity`; con `prefers-reduced-motion` no se carga ninguna animación ni el 3D.
- **Tono:** español neutro con tuteo (según el Manual de Marca), sin promesas económicas.

## Formulario de contacto

`public/api/contacto.php`: valida del lado del servidor, descarta spam (honeypot,
envío en menos de 3 s, máximo 5 por IP por hora, chequeo de origen), **guarda cada
consulta en `consultas.csv`** en una carpeta privada fuera de `public_html` y la
reenvía por email al destino de su perfil.

Configuración en el servidor (una sola vez):

1. Crear la casilla de correo en `plusactivosholding.com` (hoy no existe ninguna).
2. Copiar `server-config/contacto-config.example.php` a
   `/home/<usuario>/domains/plusactivosholding.com/activos-privado/contacto-config.php`
   (al lado de `public_html`, no adentro) y completar remitente y destinos.
3. Cargar la casilla pública en `empresa.json → contacto.email` y rebuildear.

Desde el 13/12/2026 el sitio publica `public/api/contacto-config.php` con remitente y destino `contacto@plusactivosholding.com` (solo direcciones; el envío usa `mail()` del hosting, sin contraseña). Un `contacto-config.php` en `activos-privado/` pisa esos valores.

Sin configuración el formulario igual funciona: registra la consulta en el CSV, no envía email.

## Analítica

Los CTA (`data-track`), el inicio y el envío del formulario, las pestañas de
unidades y el mapa empujan eventos a `window.dataLayer`. Con `analitica.ga4`
vacío no se carga ningún script externo.

## Despliegue (Hostinger)

El sitio se publica desde la rama `deploy-web` (contenido de `/dist`).

1. `npm run build` y revisar la lista de pendientes en consola.
2. Probar localmente con `php -S 127.0.0.1:8080 -t dist`.
3. Reemplazar el contenido de la rama `deploy-web` por el de `/dist` y commitear («web: build de producción desde <commit>»), o subir `/dist` a `public_html` desde el Administrador de archivos (con backup previo).
4. Verificar en producción: formulario (una consulta de prueba), `https://plusactivosholding.com/sitemap.xml`, vista previa al compartir el link.

Forzar HTTPS y la redirección de `www` desde hPanel: el sitio pasa por la CDN de Hostinger y una regla en `.htaccess` puede generar bucles.

## Resultados de QA (11/12/2026, build local servido con PHP)

| Prueba | Resultado |
|---|---|
| Build | OK |
| Sin JavaScript | Cifras reales, 4 unidades y mapa visibles |
| Formulario (navegador) | Validación, foco al primer error, envío y registro OK |
| Endpoint PHP | Válido, rápido, honeypot, inválido, origen ajeno, GET y límite por IP: OK |
| axe-core (WCAG 2.2 AA + buenas prácticas) | 0 violaciones en las 4 páginas |
| Consola | Sin errores |
| Lighthouse mobile | Rendimiento 99 · Accesibilidad 100 · Buenas prácticas 100 · SEO 100 · LCP 1,9 s · CLS 0 · TBT 110 ms |
| Lighthouse desktop | Rendimiento 78–81 · 100 · 100 · 100 · LCP 0,5–1,1 s · CLS 0 · TBT 380–530 ms |

El bloqueo en desktop viene de la escena 3D: en el entorno de prueba WebGL corre
por software (sin GPU). Hay que medirlo de nuevo en producción con un equipo
real. Si no llega a 90, la alternativa es reemplazar el 3D por el isotipo estático
(`hero-visual.static`), que ya existe como fallback. El servidor de prueba no
comprime ni cachea; en Hostinger lo hace el `.htaccess`. INP no se puede medir
en laboratorio: revisarlo con datos de campo (Search Console) cuando haya tráfico.
