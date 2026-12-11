// ============================================================
// Motion 2D sin dependencias — tono sobrio y financiero.
// IntersectionObserver + transiciones CSS (transform/opacity) y
// líneas que se dibujan con el scroll. Reemplaza a GSAP en el 2D:
// GSAP queda solo para la escena 3D del hero (desktop).
// Este módulo NO se carga con prefers-reduced-motion.
// ============================================================

const STAGGER = 90; // ms entre elementos de un grupo

function enPantalla(el) {
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight * 0.92 && r.bottom > 0;
}

function reveals() {
  const sueltos = [...document.querySelectorAll('[data-reveal], [data-journey], [data-milestone], [data-stage], [data-quote] .quote-l')];
  const grupos = [...document.querySelectorAll('[data-reveal-group], #stages, #journey')];
  // Escalonado: cada hijo de un grupo espera su turno.
  grupos.forEach((g) => {
    [...g.children].forEach((c, i) => {
      if (c.classList.contains('journey-line') || c.classList.contains('timeline-rail')) return;
      c.style.setProperty('--d', `${i * STAGGER}ms`);
      sueltos.push(c);
    });
  });
  document.querySelectorAll('[data-quote] .quote-l').forEach((q, i) => q.style.setProperty('--d', `${i * 140}ms`));

  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  for (const el of new Set(sueltos)) {
    if (enPantalla(el)) el.classList.add('is-in'); // lo visible al cargar no parpadea
    el.classList.add('rv');
    io.observe(el);
  }
}

function hero() {
  window.__heroTextDone = true;
  window.dispatchEvent(new CustomEvent('hero:textdone'));
}

/** Líneas que se dibujan según el avance del scroll sobre su sección. */
function lineas() {
  const items = [
    { el: document.getElementById('journey-line-fill'), box: document.getElementById('journey') },
    { el: document.getElementById('timeline-rail-fill'), box: document.getElementById('timeline') },
  ].filter((x) => x.el && x.box);
  if (!items.length) return;
  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    const vh = window.innerHeight;
    for (const { el, box } of items) {
      const r = box.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.3)));
      const horizontal = box.id === 'journey' && window.innerWidth >= 900; // en mobile el recorrido es vertical
      el.style.transform = horizontal ? `scaleX(${p})` : `scaleY(${p})`;
    }
  };
  const onScroll = () => {
    if (!pendiente) {
      pendiente = true;
      requestAnimationFrame(pintar);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  pintar();
}

export function init() {
  document.documentElement.classList.add('motion');
  hero();
  reveals();
  lineas();
}
