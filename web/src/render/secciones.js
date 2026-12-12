// ============================================================
// Plantillas de las secciones. Funciones puras: reciben el JSON de
// empresa y devuelven HTML. Se ejecutan en Node durante el build,
// así el HTML publicado ya trae textos y cifras reales.
// ============================================================
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { domainToASCII } from 'node:url';

const MAPA = JSON.parse(readFileSync(resolve(import.meta.dirname, '../data/latam-map.json'), 'utf8'));

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** Email con dominio internacional (ej. con tilde) → forma ASCII para mailto y datos estructurados. */
const emailAscii = (e = '') => {
  const [u, dom] = e.split('@');
  return dom ? `${u}@${domainToASCII(dom)}` : e;
};
const miles = (n) => new Intl.NumberFormat('es-AR').format(n);
const unidadPorId = (d, id) => d.unidades.find((u) => u.id === id);

function badge(d, estado) {
  return `<span class="badge badge-${esc(estado)}">${esc(d.estados[estado] ?? estado)}</span>`;
}

let isoId = 0;
export function isotipo(size = 30) {
  const id = `iso-g${++isoId}`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}" x1="10" y1="4" x2="38" y2="46" gradientUnits="userSpaceOnUse"><stop stop-color="#C9A961"/><stop offset="1" stop-color="#B8902F"/></linearGradient></defs><rect width="48" height="48" rx="12" fill="url(#${id})"/><rect x="21" y="12" width="6" height="24" rx="1.5" fill="#0A1F44"/><rect x="12" y="21" width="24" height="6" rx="1.5" fill="#0A1F44"/></svg>`;
}

const NAV = [
  ['#ecosistema', 'Ecosistema'],
  ['#tecnologia', 'Tecnología'],
  ['#presencia', 'Presencia'],
  ['#nosotros', 'Nosotros'],
  ['#vision', 'Visión 2030'],
  ['#alianzas', 'Alianzas e inversores'],
];

/* ---------------- Head: SEO + datos estructurados ---------------- */
export function seo(d) {
  const titulo = `${d.org.nombre} — Construimos el futuro del crédito en Latinoamérica`;
  const desc =
    'Holding que integra formación, estructura legal y contable, tecnología y capital para profesionalizar el mercado crediticio alternativo de Latinoamérica.';
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: d.org.nombre,
    alternateName: ['Más Activos Holding', 'Activos Holding'],
    url: d.org.url,
    logo: `${d.org.url}logo.svg`,
    slogan: d.org.eslogan,
    description: desc,
    ...(d.contacto.email ? { email: emailAscii(d.contacto.email) } : {}),
    founder: { '@type': 'Person', name: 'José Manuel Quiñones', jobTitle: 'Fundador & CEO' },
    areaServed: d.paises.map((p) => ({ '@type': 'Country', name: p.nombre })),
    subOrganization: d.unidades.map((u) => ({ '@type': 'Organization', name: u.nombreCompleto })),
    ...(d.contacto.redes.length ? { sameAs: d.contacto.redes.map((r) => r.url) } : {}),
  };
  return `<title>${esc(titulo)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${d.org.url}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="es_AR" />
  <meta property="og:site_name" content="${esc(d.org.nombre)}" />
  <meta property="og:title" content="${esc(titulo)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${d.org.url}" />
  <meta property="og:image" content="${d.org.url}og-image.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(titulo)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${d.org.url}og-image.png" />
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
  <script>window.__ACTIVOS__=${JSON.stringify({ ga4: d.analitica.ga4, endpoint: d.contacto.endpoint })};</script>`;
}

/* ---------------- Header ---------------- */
export function header(d) {
  return `<header class="site-header" id="site-header">
    <nav class="nav container" aria-label="Navegación principal">
      <a class="nav-brand" href="#inicio" aria-label="${esc(d.org.nombre)} — inicio">${isotipo(30)}<span class="nav-word">Activos <span class="nav-word-sub">Holding</span></span></a>
      <button class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="nav-menu" aria-label="Abrir menú">
        <span class="nav-toggle-bar" aria-hidden="true"></span><span class="nav-toggle-bar" aria-hidden="true"></span>
      </button>
      <ul class="nav-menu" id="nav-menu">
        ${NAV.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}
        <li class="nav-cta-item"><a class="btn btn-gold btn-sm nav-cta" href="#contacto" data-track="nav_contacto">Contacto</a></li>
      </ul>
    </nav>
  </header>`;
}

/* ---------------- 01 · Hero ---------------- */
export function hero(d) {
  return `<section class="hero" id="inicio" aria-labelledby="hero-title">
      <div class="container hero-grid">
        <div class="hero-copy">
          <p class="eyebrow eyebrow-light" data-hero="eyebrow">Holding financiero y tecnológico · Latinoamérica</p>
          <h1 class="hero-title" id="hero-title" data-hero="title">
            <span class="line">Construimos el futuro</span>
            <span class="line">del crédito en <em>Latinoamérica.</em></span>
          </h1>
          <p class="hero-sub" data-hero="sub">Integramos educación, tecnología, capital y estructura empresarial para que el mercado crediticio alternativo se convierta en una industria profesional, sostenible y escalable.</p>
          <div class="hero-ctas" data-hero="ctas">
            <a class="btn btn-light" href="#ecosistema" data-track="hero_ecosistema">Conoce nuestro ecosistema</a>
            <a class="btn btn-outline" href="#alianzas" data-track="hero_alianzas">Alianzas estratégicas</a>
          </div>
          <p class="hero-slogan" data-hero="stats">${esc(d.org.eslogan)}</p>
        </div>
        <div class="hero-visual" id="hero-visual" aria-hidden="true">
          <svg class="hero-fallback" viewBox="0 0 240 240" fill="none" aria-hidden="true" focusable="false">
            <defs><linearGradient id="hero-gold" x1="50" y1="20" x2="190" y2="230" gradientUnits="userSpaceOnUse"><stop stop-color="#C9A961"/><stop offset="1" stop-color="#B8902F"/></linearGradient></defs>
            <rect x="30" y="30" width="180" height="180" rx="44" fill="url(#hero-gold)" opacity="0.16"/>
            <rect x="52" y="52" width="136" height="136" rx="34" fill="url(#hero-gold)"/>
            <rect x="110" y="82" width="20" height="76" rx="5" fill="#0A1F44"/>
            <rect x="82" y="110" width="76" height="20" rx="5" fill="#0A1F44"/>
          </svg>
          <ul class="hero-units">
            ${d.unidades.map((u, i) => `<li class="hero-unit hero-unit-${i}" style="--c:${u.color}">${esc(u.nombre)}</li>`).join('')}
          </ul>
        </div>
      </div>
    </section>`;
}

/* ---------------- 02 · Resultados (impacto en cifras) ---------------- */
function valorMetrica(m) {
  if (m.texto) return `<span class="metric-word">${esc(m.texto)}</span>`;
  return `<span class="metric-prefix">${esc(m.prefijo)}</span><span class="metric-num" data-count-to="${m.valor}">${miles(m.valor)}</span>${m.sufijo ? `<span class="metric-suffix">${esc(m.sufijo)}</span>` : ''}`;
}

export function cifras(d) {
  const principales = d.metricas.filter((m) => m.nivel === 'principal');
  const secundarias = d.metricas.filter((m) => m.nivel === 'secundaria');
  return `<section class="section section-cifras" id="cifras" aria-labelledby="cifras-title">
      <div class="container">
        <div class="section-head section-head-wide">
          <p class="eyebrow" data-reveal>Nuestro impacto en cifras</p>
          <h2 class="title-xl" id="cifras-title" data-reveal>Resultados, no promesas.</h2>
          <p class="lead" data-reveal>Cada unidad del holding tiene un resultado medible. Esto es lo que el ecosistema ya construyó, etapa por etapa.</p>
        </div>
        <ol class="results" data-reveal-group>
          ${principales
            .map((m, i) => {
              const u = unidadPorId(d, m.unidad);
              return `<li class="result" style="--c:${u.color};--c-ink:${u.colorTexto}">
            <p class="result-unit"><span class="result-step">${String(i + 1).padStart(2, '0')}</span>${esc(u.nombre)} · ${esc(u.rol)}</p>
            <p class="result-value">${valorMetrica(m)}</p>
            <p class="result-label">${esc(m.etiqueta)}</p>
            <p class="result-detail">${esc(m.detalle)}</p>
          </li>`;
            })
            .join('')}
        </ol>
        <dl class="results-secondary" data-reveal>
          ${secundarias.map((m) => `<div><dt>${esc(m.etiqueta)}</dt><dd>${valorMetrica(m)}</dd></div>`).join('')}
        </dl>
        <p class="metrics-note">Datos internos de ${esc(d.org.nombre)}, actualizados a ${fechaLarga(d._actualizado)}.</p>
      </div>
    </section>`;
}

function fechaLarga(iso) {
  const [y, m] = iso.split('-').map(Number);
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return `${meses[m - 1]} de ${y}`;
}

/* ---------------- Recorridos por perfil ---------------- */
export function recorridos(d) {
  return `<section class="section section-tight section-paths" aria-labelledby="paths-title">
      <div class="container">
        <h2 class="paths-title" id="paths-title" data-reveal>¿Por dónde empezar?</h2>
        <ul class="paths" data-reveal-group>
          ${d.recorridos
            .map(
              (r) => `<li><a class="path" href="#contacto" data-perfil="${esc(r.perfil)}" data-track="recorrido_${esc(r.id)}">
              <span class="path-dest">${esc(r.destino)}</span>
              <span class="path-title">${esc(r.titulo)}</span>
              <span class="path-text">${esc(r.texto)}</span>
              <span class="path-arrow" aria-hidden="true">→</span>
            </a></li>`,
            )
            .join('')}
        </ul>
      </div>
    </section>`;
}

/* ---------------- 03 · Problema ---------------- */
export function problema(d) {
  return `<section class="section section-warm" id="problema" aria-labelledby="problema-title">
      <div class="container split">
        <div class="split-aside">
          <p class="eyebrow" data-reveal>El problema que estamos resolviendo</p>
          <h2 class="title-xl" id="problema-title" data-reveal>Un mercado enorme que opera sin estructura.</h2>
          <p class="lead" data-reveal>La demanda de crédito que el sistema tradicional no atiende la absorben miles de prestamistas que operan con capital propio y clientes reales, pero sin método, sin sistemas y sin respaldo legal.</p>
          <div class="facts">
            ${d.mercado.datos
              .map(
                (m) => `<figure class="fact" data-reveal>
              <p class="fact-num">${esc(m.cifra)}</p>
              <p class="fact-text">${esc(m.texto)}</p>
              <figcaption>Fuente: <a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.fuente)}</a></figcaption>
            </figure>`,
              )
              .join('')}
          </div>
        </div>
        <div class="split-main">
          <ol class="problems" data-reveal-group>
            ${d.mercado.problemas
              .map((p, i) => {
                const u = unidadPorId(d, p.unidad);
                return `<li class="problem">
              <span class="problem-num">${String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>${esc(p.titulo)}</h3>
                <p>${esc(p.texto)}</p>
                <p class="problem-answer" style="--c:${u.color}"><span class="dot" aria-hidden="true"></span>Lo resuelve <a href="#unidad-${u.id}" data-tab-link="${u.id}">${esc(u.nombre)}</a></p>
              </div>
            </li>`;
              })
              .join('')}
          </ol>
        </div>
      </div>
    </section>`;
}

/* ---------------- 04 · Ecosistema ---------------- */
export function ecosistema(d) {
  const pasos = [...d.unidades].sort((a, b) => a.etapa - b.etapa || 0);
  const orden = ['academy', 'legal', 'tecnologia', 'financiera'].map((id) => unidadPorId(d, id));
  const verbos = { academy: 'Se forma', legal: 'Se formaliza', tecnologia: 'Se digitaliza', financiera: 'Accede a capital y escala' };
  void pasos;
  return `<section class="section section-warm section-eco" id="ecosistema" aria-labelledby="eco-title">
      <div class="container">
        <div class="section-head section-head-wide">
          <p class="eyebrow" data-reveal>Nuestro ecosistema empresarial</p>
          <h2 class="title-xl" id="eco-title" data-reveal>Cuatro unidades. Un solo recorrido.</h2>
          <p class="lead" data-reveal>No somos una suma de servicios. Cada unidad resuelve una etapa del crecimiento de un empresario financiero y prepara la siguiente: de la primera cartera a una empresa con estructura, sistemas y acceso a capital.</p>
        </div>

        <ol class="journey" id="journey" aria-label="Recorrido del empresario financiero">
          <span class="journey-line" aria-hidden="true"><span class="journey-line-fill" id="journey-line-fill"></span></span>
          ${orden
            .map(
              (u, i) => `<li class="journey-step" data-journey style="--c:${u.color}">
            <span class="journey-num">${i + 1}</span>
            <p class="journey-verb">${verbos[u.id]}</p>
            <p class="journey-unit">${esc(u.nombre)} · ${esc(u.rol)}</p>
          </li>`,
            )
            .join('')}
        </ol>

        <div class="units" data-tabs>
          <div class="units-tabs" role="tablist" aria-label="Unidades de negocio" hidden>
            ${orden
              .map(
                (u, i) => `<button class="units-tab" role="tab" id="tab-${u.id}" aria-controls="unidad-${u.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" style="--c:${u.color}">
              <span class="units-tab-bar" aria-hidden="true"></span>${esc(u.nombre)}<span class="units-tab-role">${esc(u.rol)}</span>
            </button>`,
              )
              .join('')}
          </div>
          ${orden.map((u) => unidad(d, u)).join('')}
        </div>
      </div>
    </section>`;
}

function unidad(d, u) {
  const cta = u.cta.href
    ? `<a class="btn btn-navy" href="${esc(u.cta.href)}" data-track="unidad_${u.id}">${esc(u.cta.texto)}</a>`
    : `<a class="btn btn-navy" href="#contacto" data-perfil="${esc(u.cta.perfil)}" data-track="unidad_${u.id}">${esc(u.cta.texto)}</a>`;
  return `<div class="unit" id="unidad-${u.id}" role="tabpanel" aria-labelledby="tab-${u.id}" style="--c:${u.color};--c-ink:${u.colorTexto}" data-unit="${u.id}">
            <header class="unit-head">
              <span class="unit-bar" aria-hidden="true"></span>
              <p class="unit-role">${esc(u.rol)}</p>
              <h3>${esc(u.nombreCompleto)}</h3>
              ${badge(d, u.estado)}
            </header>
            <div class="unit-body">
              <p class="unit-value">${esc(u.propuesta)}</p>
              <dl class="unit-facts">
                <div><dt>El problema</dt><dd>${esc(u.problema)}</dd></div>
                <div><dt>Para quién</dt><dd>${esc(u.perfil)}</dd></div>
              </dl>
              <div class="unit-solutions">
                <p class="unit-solutions-title">Soluciones</p>
                <ul>${u.soluciones.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
              </div>
              <div class="unit-cta">${cta}</div>
            </div>
          </div>`;
}

/* ---------------- 05 · Tecnología e IA ---------------- */
export function tecnologia(d) {
  const t = d.tecnologia;
  const grupos = ['activa', 'desarrollo', 'vision'];
  const titulos = { activa: 'Disponible hoy', desarrollo: 'En desarrollo', vision: 'Hoja de ruta' };
  return `<section class="section section-dark" id="tecnologia" aria-labelledby="tec-title">
      <div class="container">
        <div class="tec-grid">
          <div>
            <p class="eyebrow eyebrow-teal" data-reveal>Tecnología e inteligencia artificial</p>
            <h2 class="title-xl title-light" id="tec-title" data-reveal>Del cuaderno al dato.</h2>
            <p class="lead lead-light" data-reveal>Desarrollamos nuestro propio software para que cada empresa del ecosistema opere con información: cartera, caja y cobranzas en tiempo real. Es la base sobre la que estamos construyendo inteligencia crediticia para toda la red.</p>
            <ol class="tec-evo" data-reveal-group>
              ${t.evolucion
                .map(
                  (e, i) => `<li class="tec-evo-step is-${e.estado}">
                <span class="tec-evo-num">${i + 1}</span>
                <div><p class="tec-evo-title">${esc(e.titulo)} ${badge(d, e.estado)}</p><p>${esc(e.texto)}</p></div>
              </li>`,
                )
                .join('')}
            </ol>
          </div>
          ${panelSoftware()}
        </div>

        <div class="tec-matrix" data-reveal-group>
          ${grupos
            .map(
              (g) => `<div class="tec-col is-${g}">
            <p class="tec-col-title"><span class="dot" aria-hidden="true"></span>${titulos[g]}</p>
            <ul>${t.funciones
              .filter((f) => f.estado === g)
              .map((f) => `<li>${esc(f.nombre)}</li>`)
              .join('')}</ul>
          </div>`,
            )
            .join('')}
        </div>
      </div>
    </section>`;
}

function panelSoftware() {
  // Vista ilustrativa: los valores son de ejemplo y así se rotula.
  const filas = [
    ['Caja actual', '1.240.000', 'up'],
    ['Recaudo del día', '312.000', ''],
    ['Capital prestado', '860.000', ''],
    ['Mora', '54.000', 'warn'],
  ];
  return `<figure class="panel-wrap" data-reveal>
          <div class="panel" id="software-panel" role="img" aria-label="Vista ilustrativa del panel de caja del software de gestión, con datos de ejemplo">
            <div class="panel-top">
              <span class="panel-dot" aria-hidden="true"></span>
              <span class="panel-brand">A+ <b>Tecnología</b></span>
              <span class="panel-title">Resumen de caja</span>
            </div>
            <div class="panel-grid">
              ${filas
                .map(
                  ([l, v, c], i) => `<div class="panel-stat${i === 0 ? ' panel-stat-hero' : ''}">
                <span class="panel-label">${l}</span>
                <span class="panel-value${c === 'warn' ? ' warn' : ''}">$ ${v}</span>
              </div>`,
                )
                .join('')}
            </div>
            <div class="panel-progress">
              <div class="panel-progress-head"><span>Recaudo de hoy</span><span class="teal">78%</span></div>
              <div class="panel-progress-track"><span class="panel-progress-fill" id="panel-progress-fill"></span></div>
            </div>
            <div class="panel-alert"><span class="panel-alert-dot" aria-hidden="true"></span>3 cuotas vencen hoy · aviso enviado</div>
          </div>
          <figcaption class="panel-caption">Vista ilustrativa con datos de ejemplo.</figcaption>
        </figure>`;
}

/* ---------------- 06 · Presencia ---------------- */
export function presencia(d) {
  const nivelDe = Object.fromEntries(d.paises.map((p) => [p.id, p.nivel]));
  const paths = MAPA.countries
    .map((c) => {
      const nivel = nivelDe[c.id];
      if (!nivel) return `<path class="map-base" d="${c.d}"/>`;
      const p = d.paises.find((x) => x.id === c.id);
      return `<path class="map-country is-${nivel}" data-pais="${c.id}" d="${c.d}"><title>${esc(p.nombre)} — ${esc(d.nivelesPresencia[nivel])}</title></path>`;
    })
    .join('');
  const pins = d.paises
    .map((p) => {
      const c = MAPA.countries.find((x) => x.id === p.id);
      return c ? `<circle class="map-pin is-${p.nivel}" data-pais="${p.id}" cx="${c.c[0]}" cy="${c.c[1]}" r="6"/>` : '';
    })
    .join('');
  const niveles = [...new Set(d.paises.map((p) => p.nivel))];
  return `<section class="section section-warm" id="presencia" aria-labelledby="pres-title">
      <div class="container pres-grid">
        <div class="pres-copy">
          <p class="eyebrow" data-reveal>Presencia y expansión internacional</p>
          <h2 class="title-xl" id="pres-title" data-reveal>Un modelo probado, listo para la región.</h2>
          <p class="lead" data-reveal>El modelo se construyó y se validó en Argentina. Hoy lo replicamos en la región junto a equipos legales y contables locales, para que cada empresario financiero opere con la estructura que exige su país.</p>
          <ul class="countries" data-reveal-group>
            ${d.paises
              .map(
                (p) => `<li><button type="button" class="country" data-pais="${p.id}" aria-pressed="false">
              <span class="country-name"><span class="dot is-${p.nivel}" aria-hidden="true"></span>${esc(p.nombre)}</span>
              <span class="country-level">${esc(d.nivelesPresencia[p.nivel])}</span>
              <span class="country-detail">${esc(p.detalle)}</span>
            </button></li>`,
              )
              .join('')}
          </ul>
          <p class="pres-note">En cada país trabajamos con estudios legales y contables locales, para que la estructura de cada empresa cumpla con la normativa vigente.</p>
        </div>
        <figure class="map" data-reveal>
          <svg class="map-svg" viewBox="${MAPA.viewBox}" role="img" aria-labelledby="map-title" focusable="false">
            <title id="map-title">Mapa de Latinoamérica con la presencia de ${esc(d.org.nombre)} en ${d.paises.map((p) => p.nombre).join(', ')}</title>
            <g>${paths}</g><g>${pins}</g>
          </svg>
          <figcaption class="map-legend">
            ${niveles.map((n) => `<span><span class="dot is-${n}" aria-hidden="true"></span>${esc(d.nivelesPresencia[n])}</span>`).join('')}
          </figcaption>
        </figure>
      </div>
    </section>`;
}

/* ---------------- 07 · Historia (Nosotros) ---------------- */
export function nosotros(d) {
  return `<section class="section section-warm section-story" id="nosotros" aria-labelledby="nos-title">
      <div class="container narrow">
        <p class="eyebrow" data-reveal>Nuestra historia</p>
        <h2 class="title-xl" id="nos-title" data-reveal>Primero lo hicimos. Después lo enseñamos.</h2>
        <div class="prose" data-reveal-group>
          <p>+Activos no nació en un banco ni en una consultora. Nació de operar el crédito alternativo desde adentro: con capital propio, clientes reales y ninguna estructura.</p>
          <p>José Manuel Quiñones empezó trabajando doce horas por día y formándose en sus ratos libres. Su primera financiera creció local por local hasta superar los 500 clientes. En el camino aprendió lo que hoy enseñamos: el problema del prestamista latinoamericano no es la falta de clientes, es la falta de estructura.</p>
          <p>Ese método se convirtió en Academy, y alrededor de la formación se integraron la estructura legal, la tecnología y el capital. Hoy +Activos es un holding con cuatro unidades y una convicción simple: nadie puede profesionalizar un mercado que no operó.</p>
        </div>
      </div>

      <div class="container founder-grid">
        <figure class="founder-photo" data-parallax>
          <picture>
            <source srcset="/fundador-evento.webp" type="image/webp" />
            <img src="/fundador-evento.jpg" alt="José Manuel Quiñones, fundador y CEO de +Activos Holding, de cuerpo entero junto al roll-up de la marca en un evento nacional de la comunidad" loading="lazy" decoding="async" width="1000" height="1178" />
          </picture>
        </figure>
        <blockquote class="founder-quote" data-quote>
          <p class="quote-text">
            <span class="quote-l">«Me puse un objetivo y me dije: lo voy a lograr,</span>
            <span class="quote-l">no importa cuánto tiempo me lleve.</span>
            <span class="quote-l quote-remate">Fe y determinación son las dos palabras que más me definen.»</span>
          </p>
          <footer><span class="quote-dash" aria-hidden="true"></span><cite>José Manuel Quiñones, Fundador &amp; CEO</cite></footer>
        </blockquote>
      </div>

      <div class="container narrow">
        <ol class="timeline" id="timeline">
          <span class="timeline-rail" aria-hidden="true"><span class="timeline-rail-fill" id="timeline-rail-fill"></span></span>
          ${d.historia
            .map(
              (h) => `<li class="milestone" data-milestone>
            <span class="milestone-dot" aria-hidden="true"></span>
            <p class="milestone-period">${esc(h.periodo)}</p>
            <h3>${esc(h.titulo)}</h3>
            <p>${esc(h.texto)}</p>
          </li>`,
            )
            .join('')}
        </ol>
      </div>

      <div class="container">
        <div class="mvv" data-reveal-group>
          <div class="mvv-item"><p class="mvv-label">Propósito</p><p>${esc(d.org.proposito)}</p></div>
          <div class="mvv-item"><p class="mvv-label">Misión</p><p>${esc(d.org.mision)}</p></div>
          <div class="mvv-item"><p class="mvv-label">Visión</p><p>${esc(d.org.vision)}</p></div>
        </div>
        <ul class="values" data-reveal-group>
          ${d.org.valores.map((v) => `<li><p class="value-name">${esc(v.nombre)}</p><p>${esc(v.texto)}</p></li>`).join('')}
        </ul>
      </div>
    </section>`;
}

/* ---------------- 08 · Liderazgo ---------------- */
export function liderazgo(d) {
  const pub = d.equipo.filter((p) => p.publicar);
  const conFoto = pub.filter((p) => p.foto);
  const sinFoto = pub.filter((p) => !p.foto);
  const link = (p) =>
    p.linkedin ? `<a class="person-link" href="${esc(p.linkedin)}" target="_blank" rel="noopener">LinkedIn<span class="sr-only"> de ${esc(p.nombre)}</span></a>` : '';
  return `<section class="section section-paper" id="liderazgo" aria-labelledby="lid-title">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow" data-reveal>Liderazgo y equipo directivo</p>
          <h2 class="title-xl" id="lid-title" data-reveal>Una estructura que ejecuta más allá de su fundador.</h2>
        </div>
        <div class="leaders" data-reveal-group>
          ${conFoto
            .map(
              (p) => `<article class="leader">
            <span class="leader-photo"><picture>
              <source srcset="/src/assets/fotos/${p.foto}.webp" type="image/webp" />
              <img src="/src/assets/fotos/${p.foto}.jpg" alt="Retrato de ${esc(p.nombre)}" loading="lazy" decoding="async" width="600" height="600" />
            </picture></span>
            <div><h3>${esc(p.nombre)}</h3><p class="leader-role">${esc(p.cargo)}</p><p class="leader-bio">${esc(p.bio)}</p>${link(p)}</div>
          </article>`,
            )
            .join('')}
        </div>
        ${
          sinFoto.length
            ? `<ul class="directors" data-reveal-group>
          ${sinFoto.map((p) => `<li><h3>${esc(p.nombre)}</h3><p class="leader-role">${esc(p.cargo)}</p><p class="leader-bio">${esc(p.bio)}</p>${link(p)}</li>`).join('')}
        </ul>`
            : ''
        }
        <p class="team-note">El equipo se completa con responsables de Academy, operación financiera y atención al cliente, y con estudios legales y contables aliados en Argentina, Colombia y México.</p>
      </div>
    </section>`;
}

/* ---------------- 09 · Comunidad ---------------- */
function fotoEvento(f, sizes) {
  const base = `/src/assets/eventos/${f.archivo}`;
  const multi = f.rol === 'portada';
  const webp = multi ? `${base}-800.webp 800w, ${base}-1600.webp 1600w` : `${base}.webp`;
  const jpg = multi ? `${base}-1600.jpg` : `${base}.jpg`;
  const jpgSet = multi ? ` srcset="${base}-800.jpg 800w, ${base}-1600.jpg 1600w" sizes="${sizes}"` : '';
  return `<picture>
              <source type="image/webp" srcset="${webp}"${multi ? ` sizes="${sizes}"` : ''} />
              <img src="${jpg}"${jpgSet} alt="${esc(f.alt)}" width="${f.ancho}" height="${f.alto}" loading="lazy" decoding="async" />
            </picture>`;
}

export function comunidad(d) {
  const c = d.comunidad;
  const testimonios = c.testimonios.filter((t) => t.autorizado);
  const portada = c.fotos.find((f) => f.rol === 'portada');
  const impacto = c.fotos.find((f) => f.rol === 'impacto');
  const programas = c.programas.filter((p) => p.mostrar !== false);
  return `<section class="section section-warm" id="comunidad" aria-labelledby="com-title">
      <div class="container">
        <div class="section-head">
          <p class="eyebrow" data-reveal>Comunidad e impacto empresarial</p>
          <h2 class="title-xl" id="com-title" data-reveal>Empresarios que ya dieron el paso.</h2>
          <p class="lead" data-reveal>La comunidad de +Activos se encuentra en clases en vivo, rondas de negocios y encuentros presenciales donde se reconoce a quienes formalizaron su empresa.</p>
        </div>
        ${
          portada
            ? `<figure class="community-photo" data-reveal>
            ${fotoEvento(portada, '(min-width: 1240px) 1184px, 100vw')}
            <figcaption>${esc(portada.pie)}</figcaption>
          </figure>`
            : ''
        }
        <div class="community">
          <ol class="events" data-reveal-group>
            ${c.eventos
              .map(
                (e) => `<li class="event">
              <p class="event-meta"><span>${esc(e.fecha)}</span> · ${esc(e.lugar)}</p>
              <h3>${esc(e.titulo)}</h3>
              <p>${esc(e.texto)}</p>
            </li>`,
              )
              .join('')}
            ${programas.map((p) => `<li class="event event-program"><p class="event-meta"><span>Programa</span> · En vivo</p><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></li>`).join('')}
          </ol>
          <figure class="impact${impacto ? ' has-photo' : ''}" data-reveal>
            ${impacto ? `<div class="impact-photo">${fotoEvento(impacto)}</div>` : ''}
            <div class="impact-body">
              <p class="impact-num">+80%</p>
              <p class="impact-text">del primer grupo de 30 personas que validó el método vive hoy de su cartera.</p>
              <figcaption>${impacto ? `${esc(impacto.pie)}. ` : ''}Dato del grupo de validación del método, informado por el fundador.</figcaption>
            </div>
          </figure>
        </div>
        ${
          testimonios.length
            ? `<ul class="testimonials" data-reveal-group>${testimonios
                .map(
                  (t) => `<li><blockquote><p>«${esc(t.texto)}»</p><footer><strong>${esc(t.nombre)}</strong> · ${esc(t.empresa)}, ${esc(t.ciudad)}</footer></blockquote></li>`,
                )
                .join('')}</ul>`
            : ''
        }
      </div>
    </section>`;
}

/* ---------------- 10 · Visión 2030 ---------------- */
export function vision(d) {
  const estadoTxt = { activa: 'En curso', desarrollo: 'En desarrollo', vision: 'Visión' };
  return `<section class="section section-navy" id="vision" aria-labelledby="vis-title">
      <div class="container">
        <div class="section-head section-head-wide">
          <p class="eyebrow eyebrow-light" data-reveal>Visión 2030</p>
          <h2 class="title-xl title-light" id="vis-title" data-reveal>Hacia la infraestructura crediticia de Latinoamérica.</h2>
          <p class="lead lead-light" data-reveal>Nuestra hoja de ruta avanza en cuatro etapas. Las dos primeras ya están en marcha; las siguientes son la dirección estratégica que guía cada decisión que tomamos hoy.</p>
        </div>
        <ol class="stages" id="stages">
          ${d.vision2030
            .map(
              (s) => `<li class="stage is-${s.estado}" data-stage>
            <p class="stage-num">Etapa ${esc(s.num)}</p>
            <h3>${esc(s.titulo)}</h3>
            <p>${esc(s.texto)}</p>
            <span class="stage-status">${estadoTxt[s.estado]}</span>
          </li>`,
            )
            .join('')}
        </ol>
        <p class="stages-note">La visión 2030 expresa una dirección estratégica. No describe servicios disponibles hoy ni constituye un compromiso de resultados.</p>
      </div>
    </section>`;
}

/* ---------------- 11 · Alianzas e inversores ---------------- */
export function alianzas(d) {
  const a = d.alianzas;
  return `<section class="section section-warm" id="alianzas" aria-labelledby="ali-title">
      <div class="container split">
        <div class="split-aside">
          <p class="eyebrow" data-reveal>Inversores y alianzas estratégicas</p>
          <h2 class="title-xl" id="ali-title" data-reveal>Construyamos el futuro del crédito juntos.</h2>
          <p class="lead" data-reveal>${esc(a.tesis)}</p>
          <div class="ali-ctas" data-reveal>
            <a class="btn btn-navy" href="#contacto" data-perfil="alianza" data-track="alianzas_contacto">Contacto institucional</a>
            <a class="btn btn-ghost" href="#contacto" data-perfil="inversion" data-track="inversores_contacto">Soy inversor</a>
          </div>
        </div>
        <div class="split-main">
          <ul class="partners" data-reveal-group>
            ${a.perfiles.map((p) => `<li><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></li>`).join('')}
          </ul>
          <p class="disclaimer">${esc(a.aviso)}</p>
        </div>
      </div>
    </section>`;
}

/* ---------------- 12 · Contacto ---------------- */
export function contacto(d) {
  const paises = ['Argentina', 'Bolivia', 'Chile', 'Colombia', 'Costa Rica', 'Ecuador', 'El Salvador', 'España', 'Estados Unidos', 'Guatemala', 'Honduras', 'México', 'Nicaragua', 'Panamá', 'Paraguay', 'Perú', 'República Dominicana', 'Uruguay', 'Venezuela', 'Otro'];
  const canales = [];
  if (d.contacto.email) canales.push(`<li>Email: <a href="mailto:${esc(emailAscii(d.contacto.email))}" data-track="email_contacto">${esc(d.contacto.email)}</a></li>`);
  if (d.contacto.whatsapp) canales.push(`<li>WhatsApp: <a href="https://wa.me/${esc(d.contacto.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">${esc(d.contacto.whatsapp)}</a></li>`);
  return `<section class="section section-paper" id="contacto" aria-labelledby="con-title">
      <div class="container contact-grid">
        <div class="contact-copy">
          <p class="eyebrow" data-reveal>Contacto institucional</p>
          <h2 class="title-xl" id="con-title" data-reveal>Hablemos.</h2>
          <p class="lead" data-reveal>Cuéntanos quién eres y qué buscas. Cada consulta llega al área que corresponde y la responde una persona del equipo.</p>
          ${canales.length ? `<ul class="contact-channels">${canales.join('')}</ul>` : ''}
          <ol class="contact-steps">
            <li><span>1</span>Eliges el motivo de tu consulta y nos cuentas qué necesitas.</li>
            <li><span>2</span>La consulta llega directamente al área que corresponde.</li>
            <li><span>3</span>Una persona del equipo te responde por email.</li>
          </ol>
        </div>

        <form class="contact-form" id="contact-form" action="${esc(d.contacto.endpoint)}" method="post" novalidate>
          <fieldset class="field-perfil">
            <legend>¿Cuál es tu consulta?</legend>
            <div class="chips">
              ${d.perfilesContacto
                .map(
                  (p, i) => `<label class="chip"><input type="radio" name="perfil" value="${p.id}" ${i === 0 ? 'required' : ''} /><span>${esc(p.texto)}</span></label>`,
                )
                .join('')}
            </div>
            <p class="field-error" id="err-perfil" hidden>Elige el motivo de tu consulta.</p>
          </fieldset>
          <div class="field-row">
            <div class="field">
              <label for="f-nombre">Nombre y apellido</label>
              <input id="f-nombre" name="nombre" type="text" autocomplete="name" required maxlength="120" aria-describedby="err-nombre" />
              <p class="field-error" id="err-nombre" hidden>Escribe tu nombre.</p>
            </div>
            <div class="field">
              <label for="f-email">Email</label>
              <input id="f-email" name="email" type="email" autocomplete="email" required maxlength="160" aria-describedby="err-email" />
              <p class="field-error" id="err-email" hidden>Escribe un email válido.</p>
            </div>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="f-telefono">Teléfono <span class="opt">(opcional)</span></label>
              <input id="f-telefono" name="telefono" type="tel" autocomplete="tel" maxlength="40" />
            </div>
            <div class="field">
              <label for="f-pais">País</label>
              <select id="f-pais" name="pais" required aria-describedby="err-pais">
                <option value="">Seleccionar</option>
                ${paises.map((p) => `<option>${p}</option>`).join('')}
              </select>
              <p class="field-error" id="err-pais" hidden>Selecciona tu país.</p>
            </div>
          </div>
          <div class="field">
            <label for="f-empresa">Empresa u organización <span class="opt">(opcional)</span></label>
            <input id="f-empresa" name="empresa" type="text" autocomplete="organization" maxlength="160" />
          </div>
          <div class="field">
            <label for="f-mensaje">Mensaje</label>
            <textarea id="f-mensaje" name="mensaje" rows="4" required minlength="10" maxlength="3000" aria-describedby="err-mensaje"></textarea>
            <p class="field-error" id="err-mensaje" hidden>Cuéntanos en al menos 10 caracteres qué necesitas.</p>
          </div>
          <div class="hp" aria-hidden="true">
            <label for="f-web">No completar</label>
            <input id="f-web" name="web" type="text" tabindex="-1" autocomplete="off" />
          </div>
          <input type="hidden" name="t" id="f-t" value="" />
          <div class="field-consent">
            <input id="f-consent" name="consentimiento" type="checkbox" value="si" required aria-describedby="err-consent" />
            <label for="f-consent">Acepto la <a href="/privacidad.html">política de privacidad</a> y el tratamiento de mis datos para responder esta consulta.</label>
          </div>
          <p class="field-error" id="err-consent" hidden>Necesitamos tu consentimiento para responderte.</p>
          <div class="form-actions">
            <button class="btn btn-gold" type="submit" id="f-submit">Enviar consulta</button>
          </div>
          <div class="form-status" id="form-status" role="status" aria-live="polite" tabindex="-1"></div>
        </form>
      </div>
    </section>`;
}

/* ---------------- 13 · Footer ---------------- */
export function footer(d) {
  const year = new Date().getFullYear();
  return `<footer class="footer" aria-label="Pie de página">
    <div class="container footer-grid">
      <div class="footer-brand">
        <a class="footer-logo" href="/">${isotipo(34)}<span>${esc(d.org.nombre)}</span></a>
        <p class="footer-slogan">${esc(d.org.eslogan)}</p>
        <p class="footer-desc">Formación, estructura, tecnología y capital para el mercado crediticio alternativo de Latinoamérica.</p>
      </div>
      <nav class="footer-col" aria-label="Unidades de negocio">
        <p class="footer-title">Ecosistema</p>
        <ul>${d.unidades.map((u) => `<li><a href="/#unidad-${u.id}" data-tab-link="${u.id}">${esc(u.nombreCompleto)}</a></li>`).join('')}</ul>
      </nav>
      <nav class="footer-col" aria-label="Institucional">
        <p class="footer-title">Institucional</p>
        <ul>${NAV.map(([h, t]) => `<li><a href="/${h}">${t}</a></li>`).join('')}<li><a href="/#contacto">Contacto</a></li></ul>
      </nav>
      <div class="footer-col">
        <p class="footer-title">Legal</p>
        <ul>
          <li><a href="/privacidad.html">Política de privacidad</a></li>
          <li><a href="/terminos.html">Términos y condiciones</a></li>
          <li><a href="/legal.html">Aviso legal</a></li>
        </ul>
        ${d.contacto.email ? `<p class="footer-title footer-title-gap">Contacto</p><ul><li><a class="footer-email" href="mailto:${esc(emailAscii(d.contacto.email))}" data-track="email_footer">${esc(d.contacto.email)}</a></li></ul>` : ''}
        ${d.contacto.redes.length ? `<ul class="footer-social">${d.contacto.redes.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.nombre)}</a></li>`).join('')}</ul>` : ''}
      </div>
    </div>
    <div class="container footer-bottom">
      <p>© <span data-year>${year}</span> ${esc(d.org.nombre)}. Todos los derechos reservados.${d.legal.razonSocial ? ` Titular: ${esc(d.legal.razonSocial)}${d.legal.cuit ? ` · CUIT ${esc(d.legal.cuit)}` : ''}.` : ''}</p>
      <p>${esc(d.alianzas.aviso)}</p>
    </div>
  </footer>`;
}

/* ---------------- Páginas legales: cabecera simple ---------------- */
export function legalHeader(d) {
  return `<header class="legal-header"><div class="container"><a class="nav-brand" href="/" aria-label="${esc(d.org.nombre)} — volver al inicio">${isotipo(28)}<span class="nav-word">Activos <span class="nav-word-sub">Holding</span></span></a></div></header>`;
}

/** Bloque con los datos del responsable; si faltan, lo dice explícitamente. */
export function legalResponsable(d) {
  const l = d.legal;
  const filas = [
    ['Titular del sitio', l.razonSocial || d.org.nombre],
    ['CUIT', l.cuit],
    ['Domicilio legal', l.domicilio],
    ['Contacto', d.contacto.email || 'a través del formulario de contacto de este sitio'],
  ].filter(([, v]) => v);
  return `<dl class="legal-data">${filas.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
}
