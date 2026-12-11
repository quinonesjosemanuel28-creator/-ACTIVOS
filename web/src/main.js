import './styles.css';

// ============================================================
// +Activos Holding — main.js
// Mejora progresiva: sin JS el sitio se lee completo (cifras reales,
// todas las unidades visibles, lista de países y formulario que postea).
// ============================================================

const CFG = window.__ACTIVOS__ ?? {};
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mqMenu = window.matchMedia('(max-width: 1099px)');
const mqMobile = window.matchMedia('(max-width: 768px)');

/* ---------- Analítica: eventos a dataLayer; GA4 solo si hay ID ---------- */
window.dataLayer = window.dataLayer || [];
function track(evento, params = {}) {
  window.dataLayer.push({ event: evento, ...params });
}
if (CFG.ga4) {
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(CFG.ga4)}`;
  document.head.appendChild(s);
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', CFG.ga4, { anonymize_ip: true });
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-track]');
  if (el) track('cta_click', { cta: el.dataset.track });
});

/* ---------- Año dinámico ---------- */
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------- Header ---------- */
const header = document.getElementById('site-header');
if (header) {
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------- Menú: un solo UL; en mobile oculto con aria-hidden + inert ---------- */
const toggle = document.getElementById('nav-toggle');
const menu = document.getElementById('nav-menu');
if (toggle && menu) {
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    if (mqMenu.matches) {
      menu.setAttribute('aria-hidden', String(!open));
      open ? menu.removeAttribute('inert') : menu.setAttribute('inert', '');
    }
  };
  const sync = () => {
    if (mqMenu.matches) setMenu(false);
    else {
      menu.classList.remove('open');
      header.classList.remove('menu-open');
      menu.removeAttribute('aria-hidden');
      menu.removeAttribute('inert');
      toggle.setAttribute('aria-expanded', 'false');
    }
  };
  sync();
  mqMenu.addEventListener('change', sync);
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => e.target.closest('a') && mqMenu.matches && setMenu(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });

  // Link activo según la sección visible.
  const links = [...menu.querySelectorAll('a[href^="#"]:not(.btn)')];
  const secciones = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
  const visibles = new Set();
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => (en.isIntersecting ? visibles.add(en.target.id) : visibles.delete(en.target.id)));
      const actual = [...visibles].pop();
      links.forEach((a) => {
        const on = a.hash === `#${actual}`;
        a.classList.toggle('active', on);
        on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
      });
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  secciones.forEach((s) => io.observe(s));
}

/* ---------- Contadores: el HTML ya trae el valor final ---------- */
// Solo animamos los que están fuera de pantalla al cargar: se ponen en 0
// (invisibles para el usuario) y cuentan al entrar. Sin JS, o con
// movimiento reducido, se ve siempre el número real.
const fmt = new Intl.NumberFormat('es-AR');
function contar(el) {
  const to = Number(el.dataset.countTo);
  const dur = 1100;
  const t0 = performance.now();
  const tick = (t) => {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = fmt.format(Math.round(to * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
if (!reducedMotion && 'IntersectionObserver' in window) {
  const pendientes = [...document.querySelectorAll('[data-count-to]')].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.top > window.innerHeight || r.bottom < 0;
  });
  pendientes.forEach((el) => (el.textContent = '0'));
  const cio = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) {
        contar(en.target);
        cio.unobserve(en.target);
      }
    }),
    { threshold: 0.5 },
  );
  pendientes.forEach((el) => cio.observe(el));
}

/* ---------- Unidades: tabs accesibles (patrón WAI-ARIA) ---------- */
const tabsRoot = document.querySelector('[data-tabs]');
let activarTab = () => {};
if (tabsRoot) {
  const lista = tabsRoot.querySelector('[role="tablist"]');
  const tabs = [...lista.querySelectorAll('[role="tab"]')];
  const paneles = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  tabsRoot.classList.add('is-tabs');
  lista.hidden = false;
  activarTab = (idx, foco = false) => {
    tabs.forEach((t, i) => {
      const on = i === idx;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      paneles[i].hidden = !on;
    });
    if (foco) tabs[idx].focus();
  };
  activarTab(0);
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => {
      activarTab(i);
      track('unidad_ver', { unidad: paneles[i].dataset.unit });
    });
    t.addEventListener('keydown', (e) => {
      const n = tabs.length;
      const mapa = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 };
      if (e.key in mapa) {
        e.preventDefault();
        activarTab((mapa[e.key] + n) % n, true);
      }
    });
  });
  // Links a una unidad (#unidad-x) abren su pestaña.
  const abrirDesdeHash = (hash) => {
    const i = paneles.findIndex((p) => `#${p.id}` === hash);
    if (i >= 0) {
      activarTab(i);
      return true;
    }
    return false;
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#unidad-"]');
    if (!a) return;
    const hash = a.hash;
    if (abrirDesdeHash(hash)) {
      e.preventDefault();
      document.getElementById('ecosistema').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', hash);
    }
  });
  if (location.hash.startsWith('#unidad-') && abrirDesdeHash(location.hash)) {
    requestAnimationFrame(() => document.getElementById('ecosistema').scrollIntoView());
  }
}

/* ---------- Mapa de presencia ---------- */
const mapa = document.querySelector('.map');
const paisesBtn = [...document.querySelectorAll('.country')];
if (mapa && paisesBtn.length) {
  const enfocar = (id) => {
    mapa.classList.toggle('has-focus', !!id);
    mapa.querySelectorAll('.map-country').forEach((p) => p.classList.toggle('is-focus', p.dataset.pais === id));
    paisesBtn.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pais === id)));
  };
  let fijo = null;
  paisesBtn.forEach((b) => {
    b.addEventListener('click', () => {
      fijo = fijo === b.dataset.pais ? null : b.dataset.pais;
      enfocar(fijo);
      if (fijo) track('pais_ver', { pais: fijo });
    });
    b.addEventListener('mouseenter', () => enfocar(b.dataset.pais));
    b.addEventListener('mouseleave', () => enfocar(fijo));
  });
  mapa.querySelectorAll('.map-country').forEach((p) => {
    p.addEventListener('mouseenter', () => enfocar(p.dataset.pais));
    p.addEventListener('mouseleave', () => enfocar(fijo));
    p.addEventListener('click', () => {
      fijo = fijo === p.dataset.pais ? null : p.dataset.pais;
      enfocar(fijo);
      document.querySelector(`.country[data-pais="${p.dataset.pais}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  });
}

/* ---------- Formulario de contacto ---------- */
const form = document.getElementById('contact-form');
if (form) {
  const status = document.getElementById('form-status');
  const submit = document.getElementById('f-submit');
  const tField = document.getElementById('f-t');
  tField.value = String(Date.now()); // trampa de tiempo: los bots envían en < 3 s

  // Preselección de perfil desde cualquier CTA con data-perfil.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-perfil]');
    if (!a) return;
    const radio = form.querySelector(`input[name="perfil"][value="${a.dataset.perfil}"]`);
    if (radio) radio.checked = true;
  });

  const reglas = [
    { name: 'perfil', err: 'err-perfil', ok: () => !!form.querySelector('input[name="perfil"]:checked') },
    { name: 'nombre', err: 'err-nombre', ok: (v) => v.trim().length >= 2 },
    { name: 'email', err: 'err-email', ok: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) },
    { name: 'pais', err: 'err-pais', ok: (v) => v !== '' },
    { name: 'mensaje', err: 'err-mensaje', ok: (v) => v.trim().length >= 10 },
    { name: 'consentimiento', err: 'err-consent', ok: () => form.consentimiento.checked },
  ];

  function validar() {
    let primero = null;
    for (const r of reglas) {
      const campo = form.elements[r.name];
      const valor = campo && 'value' in campo ? campo.value : '';
      const ok = r.ok(valor);
      document.getElementById(r.err).hidden = ok;
      const input = r.name === 'perfil' ? null : form.elements[r.name];
      if (input) input.setAttribute('aria-invalid', String(!ok));
      if (!ok && !primero) primero = r.name === 'perfil' ? form.querySelector('input[name="perfil"]') : input;
    }
    return primero;
  }

  form.addEventListener('input', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true') validar();
  });

  let iniciado = false;
  form.addEventListener('focusin', () => {
    if (!iniciado) {
      iniciado = true;
      track('form_inicio');
    }
  });

  const mostrar = (tipo, texto) => {
    status.className = `form-status is-${tipo}`;
    status.textContent = texto;
    status.focus();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fallo = validar();
    if (fallo) {
      fallo.focus();
      return;
    }
    submit.setAttribute('aria-busy', 'true');
    submit.disabled = true;
    status.className = 'form-status';
    status.textContent = '';
    const datos = new FormData(form);
    try {
      const r = await fetch(form.action || CFG.endpoint, {
        method: 'POST',
        body: datos,
        headers: { Accept: 'application/json' },
      });
      const json = await r.json().catch(() => ({}));
      if (r.ok && json.ok) {
        form.reset();
        tField.value = String(Date.now());
        mostrar('ok', 'Recibimos tu consulta. Una persona del equipo te va a responder por email en los próximos días hábiles.');
        track('form_envio', { perfil: datos.get('perfil') });
      } else {
        mostrar('error', json.error || 'No pudimos enviar tu consulta. Intenta nuevamente en unos minutos.');
        track('form_error', { codigo: r.status });
      }
    } catch {
      mostrar('error', 'No pudimos conectar con el servidor. Revisa tu conexión e intenta nuevamente.');
      track('form_error', { codigo: 'red' });
    } finally {
      submit.removeAttribute('aria-busy');
      submit.disabled = false;
    }
  });
}

/* ---------- Motion 2D, solo si no hay movimiento reducido ---------- */
const visual = document.getElementById('hero-visual');
// Motion 2D sin dependencias (IntersectionObserver + CSS).
if (!reducedMotion) {
  import('./motion.js').then((m) => m.init());
} else {
  visual?.classList.add('static');
}

/* ---------- Escena 3D del hero: diferida, con fallbacks ---------- */
function webgl() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
window.addEventListener('load', () => {
  if (!visual) return;
  if (reducedMotion || mqMobile.matches || !webgl()) {
    visual.classList.add('static');
    return;
  }
  const reduced = (navigator.hardwareConcurrency ?? 8) <= 4;
  // Three.js pesa: se monta con el navegador libre, nunca antes del primer render.
  const montar = () =>
    import('./hero3d.js')
      .then((m) => m.init(visual, { reduced }))
      .catch(() => visual.classList.add('static'));
  'requestIdleCallback' in window ? requestIdleCallback(montar, { timeout: 2500 }) : setTimeout(montar, 600);
});
